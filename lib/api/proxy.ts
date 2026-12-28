import { NextResponse } from 'next/server';

export async function proxyRequest(request: Request, path: string): Promise<Response> {
  const apiUrl = process.env.API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { status: 500, message: 'API_URL is not configured' },
      { status: 500 },
    );
  }

  try {
    const headers = new Headers();

    const cookie = request.headers.get('cookie');
    const contentType = request.headers.get('content-type');

    if (cookie) {
      headers.set('cookie', cookie);
    }

    if (contentType) {
      headers.set('content-type', contentType);
    }

    const body =
      request.method === 'GET' || request.method === 'HEAD'
        ? undefined
        : await request.arrayBuffer();

    const response = await fetch(`${apiUrl.replace(/\/+$/, '')}${path}`, {
      method: request.method,
      headers,
      body,
      cache: 'no-store',
      redirect: 'manual',
    });

    const responseHeaders = new Headers();

    const responseContentType = response.headers.get('content-type');

    if (responseContentType) {
      responseHeaders.set('content-type', responseContentType);
    }

    for (const cookie of response.headers.getSetCookie()) {
      responseHeaders.append('set-cookie', cookie);
    }

    responseHeaders.set('cache-control', 'no-store');

    return new Response(
      response.status === 204 || response.status === 205 || response.status === 304
        ? null
        : response.body,
      {
        status: response.status,
        headers: responseHeaders,
      },
    );
  } catch {
    return NextResponse.json({ status: 502, message: 'Backend is unavailable' }, { status: 502 });
  }
}
