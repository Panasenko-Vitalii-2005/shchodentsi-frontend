import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/users/me/route';
import { POST as logout } from '@/app/api/auth/logout/route';
import { POST as refresh } from '@/app/api/auth/refresh/route';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as login } from '@/app/api/auth/login/route';
import { user } from './helpers/auth';

const backend = vi.fn<typeof fetch>();
const request = (path = '/api/users/me', cookie = '') =>
  new Request(`http://localhost:3000${path}`, {
    method: path === '/api/users/me' ? 'GET' : 'POST',
    headers: { Cookie: cookie },
  });

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://backend:3001/');
  vi.stubGlobal('fetch', backend);
  backend.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('existing shared authentication proxies', () => {
  it('forwards current-user requests and cookies without caching', async () => {
    backend.mockResolvedValueOnce(Response.json({ status: 200, data: user }));
    const response = await GET(
      request('/api/users/me', 'accessToken=access; refreshToken=refresh'),
    );
    expect(await response.json()).toEqual({ status: 200, data: user });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(backend.mock.calls[0][0]).toBe('http://backend:3001/api/users/me');
    const options = backend.mock.calls[0][1];
    expect(new Headers(options?.headers).get('cookie')).toBe(
      'accessToken=access; refreshToken=refresh',
    );
    expect(options).toMatchObject({ method: 'GET', cache: 'no-store', redirect: 'manual' });
  });

  it('returns a 401 without adding a second server-side refresh mechanism', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect((await GET(request('/api/users/me', 'refreshToken=refresh'))).status).toBe(401);
    expect(backend).toHaveBeenCalledOnce();
  });

  it('preserves both rotated cookies from the shared refresh route', async () => {
    const result = Response.json({ status: 200 });
    result.headers.append('set-cookie', 'accessToken=new-access; Path=/; HttpOnly; SameSite=Lax');
    result.headers.append('set-cookie', 'refreshToken=new-refresh; Path=/; HttpOnly; SameSite=Lax');
    backend.mockResolvedValueOnce(result);
    const response = await refresh(request('/api/auth/refresh', 'refreshToken=old'));
    expect(backend.mock.calls[0][0]).toBe('http://backend:3001/api/auth/refresh');
    expect(response.headers.getSetCookie()).toEqual(result.headers.getSetCookie());
  });

  it('forwards backend logout and its cookie deletions with an empty 204 body', async () => {
    const result = new Response(null, { status: 204 });
    result.headers.append('set-cookie', 'accessToken=; Path=/; Max-Age=0');
    result.headers.append('set-cookie', 'refreshToken=; Path=/; Max-Age=0');
    backend.mockResolvedValueOnce(result);
    const response = await logout(request('/api/auth/logout', 'accessToken=access'));
    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(response.headers.getSetCookie()).toEqual(result.headers.getSetCookie());
    expect(backend.mock.calls[0][0]).toBe('http://backend:3001/api/auth/logout');
  });

  it('does not hide a backend logout failure or synthesize success', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 503 }));
    const response = await logout(request('/api/auth/logout', 'accessToken=access'));
    expect(response.status).toBe(503);
    expect(response.headers.getSetCookie()).toEqual([]);
    expect(backend).toHaveBeenCalledOnce();
  });

  it('returns a generic network failure without leaking connection details', async () => {
    backend.mockRejectedValueOnce(new Error('Private connection details'));
    const response = await GET(request());
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('Private connection');
  });

  it('reports missing backend configuration without making a request', async () => {
    vi.stubEnv('API_URL', '');
    expect((await GET(request())).status).toBe(500);
    expect(backend).not.toHaveBeenCalled();
  });

  it.each([
    ['register', register],
    ['login', login],
  ] as const)('preserves the current %s JSON and cookie contract', async (action, handler) => {
    const payload = JSON.stringify({
      email: user.email,
      password: 'Validpass123!',
      ...(action === 'register' ? { name: user.name } : {}),
    });
    const result = Response.json({ status: 200, message: 'Success', data: user });
    result.headers.append('set-cookie', 'accessToken=access; Path=/; HttpOnly');
    backend.mockResolvedValueOnce(result);
    const response = await handler(
      new Request(`http://localhost:3000/api/auth/${action}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: payload,
      }),
    );
    expect(await response.json()).toMatchObject({ data: user });
    expect(response.headers.getSetCookie()).toEqual(result.headers.getSetCookie());
    expect(backend.mock.calls[0][0]).toBe(`http://backend:3001/api/auth/${action}`);
    expect(new TextDecoder().decode(backend.mock.calls[0][1]?.body as ArrayBuffer)).toBe(payload);
  });
});
