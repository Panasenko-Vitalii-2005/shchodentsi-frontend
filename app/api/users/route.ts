import { NextResponse } from 'next/server';

export async function GET() {
  const apiUrl = process.env.API_URL;

  if (!apiUrl) {
    return NextResponse.json(
      { message: 'Server configuration error: API_URL is missing' },
      { status: 500 },
    );
  }

  try {
    const baseUrl = apiUrl.replace(/\/$/, '');

    const backendResponse = await fetch(`${baseUrl}/api/users`, {
      method: 'GET',
      cache: 'no-store',
    });

    const responseText = await backendResponse.text();

    let data: unknown = null;

    try {
      data = responseText ? JSON.parse(responseText) : null;
    } catch {
      data = { message: responseText || 'Unexpected server response' };
    }

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach the backend server' },
      { status: 502 },
    );
  }
}