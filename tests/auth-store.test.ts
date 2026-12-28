import { beforeEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';
import { currentUserResponse, deferred, httpError, user } from './helpers/auth';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock('@/lib/api/client', () => ({ apiClient: api }));

beforeEach(() => {
  useAuthStore.getState().clearUser();
  useAuthStore.setState({ status: 'idle' });
  api.get.mockReset().mockResolvedValue(currentUserResponse());
  api.post.mockReset().mockResolvedValue({ status: 204 });
});

describe('shared store compatibility and session restoration', () => {
  it('starts unknown and restores the shared AuthUser and authentication flag', async () => {
    expect(useAuthStore.getState()).toMatchObject({ status: 'idle', isAuthenticated: false });
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      isAuthenticated: true,
      user,
      error: null,
    });
  });

  it('preserves setUser and clearUser, including a nullable avatar', () => {
    useAuthStore.getState().setUser(user);
    expect(useAuthStore.getState()).toMatchObject({ user, isAuthenticated: true });
    useAuthStore.getState().clearUser();
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      isAuthenticated: false,
      status: 'anonymous',
      error: null,
    });
  });

  it('keeps the existing default check policy, with explicit forced revalidation', async () => {
    useAuthStore.getState().setUser(user);
    await useAuthStore.getState().restoreSession();
    expect(api.get).not.toHaveBeenCalled();
    await useAuthStore.getState().restoreSession({ force: true });
    expect(api.get).toHaveBeenCalledOnce();
    useAuthStore.getState().clearUser();
    await useAuthStore.getState().restoreSession();
    expect(api.get).toHaveBeenCalledOnce();
  });

  it('deduplicates concurrent restoration, including Strict Mode effects', async () => {
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    const first = useAuthStore.getState().restoreSession();
    const second = useAuthStore.getState().restoreSession({ force: true });
    expect(first).toBe(second);
    expect(api.get).toHaveBeenCalledOnce();
    response.resolve(currentUserResponse());
    await first;
  });

  it('keeps the known identity during a background check', async () => {
    useAuthStore.getState().setUser(user);
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    const pending = useAuthStore.getState().restoreSession({ force: true });
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      isAuthenticated: true,
    });
    response.resolve(currentUserResponse());
    await pending;
  });

  it('refreshes once through the shared client after a 401 and retries the user request', async () => {
    api.get.mockRejectedValueOnce(httpError(401));
    await useAuthStore.getState().restoreSession();
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(api.post).toHaveBeenCalledExactlyOnceWith(
      '/auth/refresh',
      undefined,
      expect.any(Object),
    );
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('clears only an unauthorized session when refresh is rejected', async () => {
    useAuthStore.getState().setUser(user);
    api.get.mockRejectedValueOnce(httpError(401));
    api.post.mockRejectedValueOnce(httpError(401));
    await useAuthStore.getState().restoreSession({ force: true });
    expect(useAuthStore.getState()).toMatchObject({
      status: 'anonymous',
      isAuthenticated: false,
      user: null,
    });
    expect(api.get).toHaveBeenCalledOnce();
  });

  it('does not refresh indefinitely if the retry is also unauthorized', async () => {
    api.get.mockRejectedValue(httpError(401));
    await useAuthStore.getState().restoreSession();
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(api.post).toHaveBeenCalledOnce();
    expect(useAuthStore.getState().status).toBe('anonymous');
  });

  it('reports refresh service failure without discarding the known user', async () => {
    useAuthStore.getState().setUser(user);
    api.get.mockRejectedValueOnce(httpError(401));
    api.post.mockRejectedValueOnce(httpError(503));
    await useAuthStore.getState().restoreSession({ force: true });
    expect(useAuthStore.getState()).toMatchObject({ status: 'error', user, isAuthenticated: true });
    expect(api.get).toHaveBeenCalledOnce();
  });

  it('keeps service/network errors distinct from anonymous and allows retry', async () => {
    api.get.mockRejectedValueOnce(new Error('Network failed'));
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState()).toMatchObject({
      status: 'error',
      user: null,
      isAuthenticated: false,
    });
    expect(api.post).not.toHaveBeenCalled();
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('authenticated');
  });

  it('rejects malformed current-user data as a service error', async () => {
    api.get.mockResolvedValueOnce({ data: { data: {} } });
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('error');
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('aborts restoration and ignores a late user after clearUser', async () => {
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    const pending = useAuthStore.getState().restoreSession();
    const signal = api.get.mock.calls[0][1].signal as AbortSignal;
    useAuthStore.getState().clearUser();
    expect(signal.aborted).toBe(true);
    response.resolve(currentUserResponse());
    await pending;
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      status: 'anonymous',
      isAuthenticated: false,
    });
  });

  it('does not overwrite a newer login or refresh its old unauthorized request', async () => {
    const response = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(response.promise);
    const pending = useAuthStore.getState().restoreSession();
    const nextUser = { ...user, _id: 'new-login' };
    useAuthStore.getState().setUser(nextUser);
    response.reject(httpError(401));
    await pending;
    expect(api.post).not.toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({ user: nextUser, isAuthenticated: true });
  });

  it('does not retry a stale refresh after a newer login', async () => {
    const refresh = deferred<object>();
    api.get.mockRejectedValueOnce(httpError(401));
    api.post.mockReturnValueOnce(refresh.promise);
    const pending = useAuthStore.getState().restoreSession();
    await vi.waitFor(() => expect(api.post).toHaveBeenCalledOnce());
    useAuthStore.getState().setUser(user);
    refresh.resolve({});
    await pending;
    expect(api.get).toHaveBeenCalledOnce();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('keeps a newer pending check when an older request settles', async () => {
    const old = deferred<ReturnType<typeof currentUserResponse>>();
    const current = deferred<ReturnType<typeof currentUserResponse>>();
    api.get.mockReturnValueOnce(old.promise).mockReturnValueOnce(current.promise);
    const first = useAuthStore.getState().restoreSession();
    useAuthStore.getState().setUser(user);
    const second = useAuthStore.getState().restoreSession({ force: true });
    old.resolve(currentUserResponse());
    await first;
    expect(useAuthStore.getState().restoreSession({ force: true })).toBe(second);
    current.resolve(currentUserResponse());
    await second;
    expect(api.get).toHaveBeenCalledTimes(2);
  });
});

describe('shared logout action', () => {
  beforeEach(() => useAuthStore.getState().setUser(user));

  it('deduplicates logout and clears the shared authentication fields after success', async () => {
    const response = deferred<object>();
    api.post.mockReturnValueOnce(response.promise);
    const first = useAuthStore.getState().logout();
    const second = useAuthStore.getState().logout();
    expect(first).toBe(second);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    response.resolve({});
    await first;
    expect(api.post).toHaveBeenCalledExactlyOnceWith('/auth/logout', undefined, expect.any(Object));
    expect(useAuthStore.getState()).toMatchObject({
      status: 'anonymous',
      user: null,
      isAuthenticated: false,
    });
  });

  it('blocks new checks during logout and ignores an earlier restoration', async () => {
    const me = deferred<ReturnType<typeof currentUserResponse>>();
    const out = deferred<object>();
    api.get.mockReturnValueOnce(me.promise);
    api.post.mockReturnValueOnce(out.promise);
    const restoration = useAuthStore.getState().restoreSession({ force: true });
    const logout = useAuthStore.getState().logout();
    await useAuthStore.getState().restoreSession({ force: true });
    me.resolve(currentUserResponse());
    await restoration;
    out.resolve({});
    await logout;
    expect(api.get).toHaveBeenCalledOnce();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('reuses the same refresh mechanism once before retrying logout', async () => {
    api.post.mockRejectedValueOnce(httpError(401));
    await useAuthStore.getState().logout();
    expect(api.post.mock.calls.map(([url]) => url)).toEqual([
      '/auth/logout',
      '/auth/refresh',
      '/auth/logout',
    ]);
    expect(useAuthStore.getState().status).toBe('anonymous');
  });

  it('finishes local logout when refresh confirms an expired session', async () => {
    api.post.mockRejectedValueOnce(httpError(401)).mockRejectedValueOnce(httpError(401));
    await useAuthStore.getState().logout();
    expect(api.post).toHaveBeenCalledTimes(2);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('does not loop when the logout retry is also unauthorized', async () => {
    api.post
      .mockRejectedValueOnce(httpError(401))
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(httpError(401));
    await useAuthStore.getState().logout();
    expect(api.post).toHaveBeenCalledTimes(3);
    expect(useAuthStore.getState().status).toBe('anonymous');
  });

  it('retains the user on service failure and supports a later logout attempt', async () => {
    api.post.mockRejectedValueOnce(httpError(503));
    await expect(useAuthStore.getState().logout()).rejects.toMatchObject({
      response: { status: 503 },
    });
    expect(useAuthStore.getState()).toMatchObject({
      user,
      status: 'authenticated',
      isAuthenticated: true,
    });
    await useAuthStore.getState().logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('does not clear a newer login when the old logout completes', async () => {
    const response = deferred<object>();
    api.post.mockReturnValueOnce(response.promise);
    const pending = useAuthStore.getState().logout();
    const nextUser = { ...user, _id: 'new-login' };
    useAuthStore.getState().setUser(nextUser);
    response.resolve({});
    await expect(pending).rejects.toSatisfy(axios.isCancel);
    expect(useAuthStore.getState()).toMatchObject({ user: nextUser, isAuthenticated: true });
  });

  it('does not refresh an old logout after the identity changes', async () => {
    const response = deferred<object>();
    api.post.mockReturnValueOnce(response.promise);
    const pending = useAuthStore.getState().logout();
    useAuthStore.getState().setUser({ ...user, _id: 'new-login' });
    response.reject(httpError(401));
    await expect(pending).rejects.toSatisfy(axios.isCancel);
    expect(api.post).toHaveBeenCalledOnce();
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });
});
