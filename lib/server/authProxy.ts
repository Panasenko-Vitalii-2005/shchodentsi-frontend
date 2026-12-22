import { NextRequest, NextResponse } from 'next/server';

const cookieNames = ['accessToken', 'refreshToken'] as const;
type CookieJar = Map<string, string>;
const refreshRequests = new Map<string, Promise<Response>>();

function updateCookies(response: Response, jar: CookieJar, outgoing: string[]) {
  for (const cookie of response.headers.getSetCookie()) {
    const pair = cookie.split(';', 1)[0];
    const separator = pair.indexOf('=');
    const name = pair.slice(0, separator);
    if (!cookieNames.some((allowed) => allowed === name)) continue;
    jar.set(name, pair.slice(separator + 1));
    // Backend cookies must belong to the frontend origin and cover all its routes.
    outgoing.push(cookie.replace(/;\s*(Domain|Path)=[^;]*/gi, '') + '; Path=/');
  }
}

function clearCookies(response: NextResponse) {
  for (const name of cookieNames) {
    response.cookies.set(name, '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    });
  }
}

export async function authProxy(request: NextRequest, action: 'current-user' | 'logout') {
  const outgoing: string[] = [];
  const jar: CookieJar = new Map();
  for (const name of cookieNames) {
    const value = request.cookies.get(name)?.value;
    if (value) jar.set(name, encodeURIComponent(value));
  }

  const finish = (response: NextResponse) => {
    response.headers.set('Cache-Control', 'no-store');
    for (const cookie of outgoing) response.headers.append('Set-Cookie', cookie);
    return response;
  };
  const unauthorized = () => {
    const response =
      action === 'logout'
        ? new NextResponse(null, { status: 204 })
        : NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    // Expired/invalid sessions cannot be restored using these cookies.
    outgoing.length = 0;
    clearCookies(response);
    return finish(response);
  };

  if (action === 'logout') {
    const origin = request.headers.get('origin');
    // Next.js may normalize nextUrl's hostname; Host reflects the browser's origin.
    const host = request.headers.get('host') ?? request.nextUrl.host;
    const expectedOrigin = `${request.nextUrl.protocol}//${host}`;
    if (origin && origin !== expectedOrigin) {
      return finish(NextResponse.json({ message: 'Forbidden' }, { status: 403 }));
    }
  }

  if (!jar.size) return unauthorized();
  const apiUrl = process.env.API_URL?.replace(/\/$/, '');
  if (!apiUrl) {
    return finish(NextResponse.json({ message: 'API_URL is not configured' }, { status: 500 }));
  }

  const callBackend = (path: string, method: 'GET' | 'POST') =>
    fetch(`${apiUrl}/api${path}`, {
      method,
      headers: { Cookie: [...jar].map(([key, value]) => `${key}=${value}`).join('; ') },
      cache: 'no-store',
      redirect: 'manual',
      signal: AbortSignal.timeout(10_000),
    });

  try {
    const path = action === 'logout' ? '/auth/logout' : '/users/me';
    const method = action === 'logout' ? 'POST' : 'GET';
    let backendResponse = await callBackend(path, method);

    if (backendResponse.status === 401 && jar.has('refreshToken')) {
      const key = `${apiUrl}:${jar.get('refreshToken')}`;
      let refresh = refreshRequests.get(key);
      if (!refresh) {
        refresh = callBackend('/auth/refresh', 'POST');
        refreshRequests.set(key, refresh);
      }
      let refreshed: Response;
      try {
        refreshed = (await refresh).clone();
      } finally {
        if (refreshRequests.get(key) === refresh) refreshRequests.delete(key);
      }
      if (refreshed.ok) {
        updateCookies(refreshed, jar, outgoing);
        backendResponse = await callBackend(path, method);
      } else {
        backendResponse = refreshed;
      }
    }

    if (backendResponse.status === 401) return unauthorized();
    if (!backendResponse.ok) {
      return finish(
        NextResponse.json(
          { message: 'Authentication service is unavailable' },
          {
            status: backendResponse.status >= 500 ? backendResponse.status : 502,
          },
        ),
      );
    }
    if (action === 'logout') {
      outgoing.length = 0;
      const response = new NextResponse(null, { status: 204 });
      clearCookies(response);
      return finish(response);
    }

    const response = NextResponse.json(await backendResponse.json());
    updateCookies(backendResponse, jar, outgoing);
    return finish(response);
  } catch {
    return finish(
      NextResponse.json(
        { message: 'Unable to reach the authentication service' },
        {
          status: 502,
        },
      ),
    );
  }
}
