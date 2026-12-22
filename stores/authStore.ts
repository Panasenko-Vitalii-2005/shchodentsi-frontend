'use client';

import { create } from 'zustand';
import { getCurrentUser } from '@/lib/api/session';
import type { User } from '@/types/user';

type AuthStatus = 'checking' | 'authenticated' | 'anonymous' | 'error';

interface AuthState {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  setUser: (user: User) => void;
  clearSession: () => void;
  restoreSession: () => Promise<void>;
}

// A generation prevents an old request from restoring a user after logout/login.
let generation = 0;
let pending: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: 'checking',
  error: null,
  setUser: (user) => {
    generation += 1;
    pending = null;
    set({ user, status: 'authenticated', error: null });
  },
  clearSession: () => {
    generation += 1;
    pending = null;
    set({ user: null, status: 'anonymous', error: null });
  },
  restoreSession: () => {
    if (pending) return pending;
    const currentGeneration = generation;
    if (get().status !== 'authenticated') set({ status: 'checking', error: null });

    const task = (async () => {
      try {
        const user = await getCurrentUser();
        if (generation !== currentGeneration) return;
        set({ user, status: user ? 'authenticated' : 'anonymous', error: null });
      } catch (error) {
        if (generation !== currentGeneration) return;
        set({
          status: 'error',
          error: error instanceof Error ? error.message : 'Не вдалося перевірити авторизацію.',
        });
      }
    })();
    pending = task;
    void task.finally(() => {
      if (pending === task) pending = null;
    });
    return task;
  },
}));
