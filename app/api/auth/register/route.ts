import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  const apiUrl = process.env.API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { message: 'Server configuration error: API_URL is missing' },
      { status: 500 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Invalid JSON request body' }, { status: 400 });
  }

  try {
    const baseUrl = apiUrl.replace(/\/$/, '');
    const backendResponse = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const responseText = await backendResponse.text();
    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText || 'Unexpected server response' };
    }

    const response = NextResponse.json(data, {
      status: backendResponse.status,
    });

    const setCookies =
      typeof backendResponse.headers.getSetCookie === 'function'
        ? backendResponse.headers.getSetCookie()
        : [];

    if (setCookies.length > 0) {
      for (const cookie of setCookies) {
        response.headers.append('set-cookie', cookie);
      }
    } else {
      const singleCookie = backendResponse.headers.get('set-cookie');
      if (singleCookie) {
        response.headers.append('set-cookie', singleCookie);
      }
    }

    return response;
  } catch {
    return NextResponse.json({ message: 'Unable to reach the backend server' }, { status: 502 });
  }
}
