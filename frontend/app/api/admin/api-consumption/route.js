import { NextResponse } from 'next/server';
import { getApiConsumptionStats } from '@/lib/memory';
import { verifyJwt } from '@/lib/auth';

export async function GET(request) {
  // Authenticate Request
  const authHeader = request.headers.get('Authorization');
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: Missing token.' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (!payload || payload.role !== 'Administrator') {
    return NextResponse.json({ error: 'Unauthorized: Administrator role required.' }, { status: 403 });
  }

  try {
    const stats = await getApiConsumptionStats();
    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
