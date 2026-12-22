import { NextRequest } from 'next/server';
import { authProxy } from '@/lib/server/authProxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return authProxy(request, 'current-user');
}
