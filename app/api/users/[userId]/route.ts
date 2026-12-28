import { proxyRequest } from '@/lib/api/proxy';

export async function GET(request: Request, { params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const { search } = new URL(request.url);

  return proxyRequest(request, `/api/users/${userId}${search}`);
}
