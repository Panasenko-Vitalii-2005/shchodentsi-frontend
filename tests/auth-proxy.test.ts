import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '@/app/api/users/me/route';
import { POST } from '@/app/api/auth/logout/route';

const backend = vi.fn<typeof fetch>();
const user = { _id: 'user-1', name: 'Марія' };
const request = (cookie = '', path = '/api/users/me', origin?: string) =>
  new NextRequest(`http://localhost:3000${path}`, {
    method: path.endsWith('logout') ? 'POST' : 'GET',
    headers: { Cookie: cookie, ...(origin ? { Origin: origin } : {}) },
  });
const refreshed = () => {
  const response = Response.json({ status: 200 });
  response.headers.append('Set-Cookie', 'accessToken=new-access; Path=/; HttpOnly; SameSite=Lax');
  response.headers.append('Set-Cookie', 'refreshToken=new-refresh; Path=/; HttpOnly; SameSite=Lax');
  return response;
};

beforeEach(() => {
  vi.stubEnv('API_URL', 'http://backend:3001');
  vi.stubGlobal('fetch', backend);
  backend.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('authentication proxy', () => {
  it('returns 401 for a visitor without contacting the backend', async () => {
    const response = await GET(request());
    expect(response.status).toBe(401);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(backend).not.toHaveBeenCalled();
  });

  it('forwards only auth cookies and returns the current user without caching', async () => {
    backend.mockResolvedValueOnce(Response.json({ status: 200, data: user }));
    const response = await GET(request('accessToken=access; unrelated=private-value'));
    expect(await response.json()).toEqual({ status: 200, data: user });
    expect(backend).toHaveBeenCalledWith(
      'http://backend:3001/api/users/me',
      expect.objectContaining({
        cache: 'no-store',
        headers: { Cookie: 'accessToken=access' },
      }),
    );
  });

  it('refreshes expired access once, retries with rotated cookies and forwards both Set-Cookie headers', async () => {
    backend
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(refreshed())
      .mockResolvedValueOnce(Response.json({ data: user }));
    const response = await GET(request('accessToken=old; refreshToken=refresh'));
    expect(response.status).toBe(200);
    expect(backend.mock.calls.map(([url]) => url)).toEqual([
      'http://backend:3001/api/users/me',
      'http://backend:3001/api/auth/refresh',
      'http://backend:3001/api/users/me',
    ]);
    expect(backend.mock.calls[2][1]?.headers).toEqual({
      Cookie: 'accessToken=new-access; refreshToken=new-refresh',
    });
    expect(response.headers.getSetCookie()).toHaveLength(2);
  });

  it('restores a session when only the refresh cookie remains', async () => {
    backend
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(refreshed())
      .mockResolvedValueOnce(Response.json({ data: user }));
    expect((await GET(request('refreshToken=refresh'))).status).toBe(200);
  });

  it('clears expired cookies if refresh is rejected and does not retry indefinitely', async () => {
    backend
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    const response = await GET(request('accessToken=old; refreshToken=expired'));
    expect(response.status).toBe(401);
    expect(backend).toHaveBeenCalledTimes(2);
    expect(response.headers.getSetCookie()).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^accessToken=;.*Max-Age=0/),
        expect.stringMatching(/^refreshToken=;.*Max-Age=0/),
      ]),
    );
  });

  it('preserves cookies and reports service errors instead of treating them as logout', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 503 }));
    const response = await GET(request('accessToken=valid'));
    expect(response.status).toBe(503);
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it('returns 502 on network failure without exposing backend details', async () => {
    backend.mockRejectedValueOnce(new Error('Private connection details'));
    const response = await GET(request('accessToken=valid'));
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain('Private connection');
  });

  it('revokes the backend session and clears both cookies on logout', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const response = await POST(
      request('accessToken=valid', '/api/auth/logout', 'http://localhost:3000'),
    );
    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(backend).toHaveBeenCalledWith(
      'http://backend:3001/api/auth/logout',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(response.headers.getSetCookie()).toHaveLength(2);
  });

  it('refreshes expired access before retrying logout', async () => {
    backend
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(refreshed())
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const response = await POST(
      request('accessToken=old; refreshToken=refresh', '/api/auth/logout'),
    );
    expect(response.status).toBe(204);
    expect(backend).toHaveBeenCalledTimes(3);
    expect(response.headers.getSetCookie().every((cookie) => cookie.includes('Max-Age=0'))).toBe(
      true,
    );
  });

  it('does not report success or erase cookies when backend logout is unavailable', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 501 }));
    const response = await POST(request('accessToken=valid', '/api/auth/logout'));
    expect(response.status).toBe(501);
    expect(response.headers.getSetCookie()).toEqual([]);
  });

  it('rejects a logout POST from another origin', async () => {
    const response = await POST(
      request('accessToken=valid', '/api/auth/logout', 'https://another-site.example'),
    );
    expect(response.status).toBe(403);
    expect(backend).not.toHaveBeenCalled();
  });

  it('uses the incoming Host when Next.js normalizes its internal URL', async () => {
    backend.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const response = await POST(
      new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          Host: '127.0.0.1:3000',
          Origin: 'http://127.0.0.1:3000',
          Cookie: 'accessToken=valid',
        },
      }),
    );
    expect(response.status).toBe(204);
  });
});
