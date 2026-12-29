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
  error: string | null;

  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  restoreSession: (options?: { force?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
}

interface SessionRequest {
  generation: number;
  controller: AbortController;
  promise: Promise<void>;
}

let generation = 0;
let restoration: SessionRequest | null = null;
let logoutRequest: SessionRequest | null = null;

function invalidateRequests() {
  generation += 1;
  restoration?.controller.abort();
  logoutRequest?.controller.abort();
  restoration = null;
  logoutRequest = null;
}

function isCurrent(request: SessionRequest) {
  return generation === request.generation && !request.controller.signal.aborted;
}

function unauthorized(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}

// Keep refresh in the shared store. The existing API proxies only forward requests.
async function withRefresh<T>(operation: () => Promise<T>, request: SessionRequest): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (!unauthorized(error) || !isCurrent(request)) throw error;
    await apiClient.post('/auth/refresh', undefined, { signal: request.controller.signal });
    if (!isCurrent(request)) throw new axios.CanceledError('Session changed');
    // Retry once: a second 401 is handled by the action, without another refresh.
    return operation();
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  status: 'idle',
  error: null,

  setUser: (user) => {
    invalidateRequests();
    set({ user, isAuthenticated: true, status: 'authenticated', error: null });
  },

  clearUser: () => {
    invalidateRequests();
    set({ user: null, isAuthenticated: false, status: 'anonymous', error: null });
  },

  restoreSession: (options) => {
    if (logoutRequest) return Promise.resolve();
    if (restoration) return restoration.promise;
    if (!options?.force && get().status !== 'idle' && get().status !== 'error') {
      return Promise.resolve();
    }

    const request: SessionRequest = {
      generation,
      controller: new AbortController(),
      promise: Promise.resolve(),
    };
    restoration = request;
    set({ status: get().isAuthenticated ? 'authenticated' : 'loading', error: null });

    request.promise = (async () => {
      try {
        const response = await withRefresh(
          () => apiClient.get<AuthResponse>('/users/me', { signal: request.controller.signal }),
          request,
        );
        if (!isCurrent(request)) return;
        const user = response.data.data;
        if (!user?._id || typeof user.name !== 'string') {
          throw new Error('Invalid current-user response');
        }
        set({ user, isAuthenticated: true, status: 'authenticated', error: null });
      } catch (error) {
        if (!isCurrent(request)) return;
        if (unauthorized(error)) {
          get().clearUser();
        } else {
          set({ status: 'error', error: 'Не вдалося перевірити авторизацію. Спробуйте ще раз.' });
        }
      } finally {
        if (restoration === request) restoration = null;
      }
    })();
    return request.promise;
  },

  logout: () => {
    if (logoutRequest) return logoutRequest.promise;
    invalidateRequests();
    const request: SessionRequest = {
      generation,
      controller: new AbortController(),
      promise: Promise.resolve(),
    };
    logoutRequest = request;

    request.promise = (async () => {
      try {
        try {
          await withRefresh(
            () => apiClient.post('/auth/logout', undefined, { signal: request.controller.signal }),
            request,
          );
        } catch (error) {
          if (!isCurrent(request)) throw new axios.CanceledError('Session changed');
          // An already expired/revoked session is also a completed local logout.
          if (!unauthorized(error)) throw error;
        }
        if (!isCurrent(request)) throw new axios.CanceledError('Session changed');
        get().clearUser();
      } finally {
        if (logoutRequest === request) logoutRequest = null;
      }
    })();
    return request.promise;
  },
}));
