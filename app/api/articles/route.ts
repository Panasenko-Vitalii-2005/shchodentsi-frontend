import { proxyRequest } from '@/lib/api/proxy';

export async function GET(request: Request) {
  const url = new URL(request.url);

  return proxyRequest(request, `/api/articles${url.search}`);
}

export async function POST(request: Request) {
  return proxyRequest(request, '/api/articles');
}
