import { NextRequest } from 'next/server';
import { authProxy } from '@/lib/server/authProxy';

export async function POST(request: NextRequest) {
  return authProxy(request, 'logout');
}
