import { create } from 'zustand';
import axios from 'axios';
import { apiClient } from '@/lib/api/client';
import type { AuthUser } from '@/types/auth';

type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'anonymous' | 'error';

interface AuthResponse {
  data: AuthUser;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  status: AuthStatus;

  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  restoreSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  status: 'idle',

  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
      status: 'authenticated',
    }),

  clearUser: () =>
    set({
      user: null,
      isAuthenticated: false,
      status: 'anonymous',
    }),

  restoreSession: async () => {
    const { status } = get();

    if (status !== 'idle' && status !== 'error') {
      return;
    }

    set({ status: 'loading' });

    try {
      let response;

      try {
        response = await apiClient.get<AuthResponse>('/users/me');
      } catch (error) {
        if (!axios.isAxiosError(error) || error.response?.status !== 401) {
          throw error;
        }

        await apiClient.post('/auth/refresh');

        response = await apiClient.get<AuthResponse>('/users/me');
      }

      if (get().status === 'loading') {
        get().setUser(response.data.data);
      }
    } catch (error) {
      if (get().status !== 'loading') {
        return;
      }

      if (axios.isAxiosError(error) && error.response?.status === 401) {
        get().clearUser();
      } else {
        set({ status: 'error' });
      }
    }
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) {
        throw error;
      }

      try {
        await apiClient.post('/auth/refresh');
      } catch (refreshError) {
        if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
          get().clearUser();
          return;
        }

        throw refreshError;
      }

      await apiClient.post('/auth/logout');
    }

    get().clearUser();
  },
}));
