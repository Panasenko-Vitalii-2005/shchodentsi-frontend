import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCurrentUser } from '@/lib/api/session';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@/types/user';

vi.mock('@/lib/api/session', () => ({ getCurrentUser: vi.fn() }));
const getUser = vi.mocked(getCurrentUser);
const user: User = {
  _id: 'user-1',
  name: 'Марія',
  email: 'maria@example.com',
  avatarUrl: '',
  savedArticles: [],
  createdAt: '',
  updatedAt: '',
};
beforeEach(() => {
  useAuthStore.getState().clearSession();
  useAuthStore.setState({ status: 'checking' });
  getUser.mockReset();
});

describe('session restoration', () => {
  it('starts in an unknown state and restores a user from the backend', async () => {
    expect(useAuthStore.getState().status).toBe('checking');
    getUser.mockResolvedValue(user);
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', user });
  });

  it('marks only an unauthorized response as anonymous', async () => {
    getUser.mockResolvedValue(null);
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', user: null });
  });

  it('reports a network error without discarding a previously known user', async () => {
    useAuthStore.getState().setUser(user);
    getUser.mockRejectedValue(new Error('Network unavailable'));
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({
      status: 'error',
      user,
      error: 'Network unavailable',
    });
  });

  it('deduplicates simultaneous checks, including React Strict Mode effects', async () => {
    getUser.mockResolvedValue(user);
    await Promise.all([
      useAuthStore.getState().restoreSession(),
      useAuthStore.getState().restoreSession(),
    ]);
    expect(getUser).toHaveBeenCalledTimes(1);
  });

  it('does not restore a stale request after logout', async () => {
    let resolve!: (value: User) => void;
    getUser.mockReturnValue(
      new Promise<User>((done) => {
        resolve = done;
      }),
    );
    const pending = useAuthStore.getState().restoreSession();
    useAuthStore.getState().clearSession();
    resolve(user);
    await pending;
    expect(useAuthStore.getState()).toMatchObject({ status: 'anonymous', user: null });
  });

  it('does not overwrite a newer login with an old anonymous response', async () => {
    let resolve!: (value: null) => void;
    getUser.mockReturnValue(
      new Promise<null>((done) => {
        resolve = done;
      }),
    );
    const pending = useAuthStore.getState().restoreSession();
    useAuthStore.getState().setUser(user);
    resolve(null);
    await pending;
    expect(useAuthStore.getState()).toMatchObject({ status: 'authenticated', user });
  });
});
