import { NextResponse } from 'next/server';
import { getApiConsumptionStats } from '@/lib/memory';
import { verifyJwt } from '@/lib/auth';
import { Redis } from '@upstash/redis';

export async function GET(request) {
  // 1. Authenticate Request - Administrator role only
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

  // 2. Parse userId query parameter
  const { searchParams } = new URL(request.url);
  const targetUserId = searchParams.get('userId');
  if (!targetUserId) {
    return NextResponse.json({ error: 'Bad Request: Missing userId parameter.' }, { status: 400 });
  }

  try {
    const stats = await getApiConsumptionStats();
    const userRecord = stats.users.find(u => u.userId === targetUserId) || {
      userId: targetUserId,
      api_calls: 0,
      tokens_consumed: 0
    };

    // Retrieve daily voice tutoring session usage
    let voiceSecondsUsed = 0;
    const dateKey = new Date().toISOString().slice(0, 10);
    const usageKey = `usage:voice:${targetUserId}:${dateKey}`;

    const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
    const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (redisUrl && redisToken) {
      const redis = new Redis({ url: redisUrl, token: redisToken });
      voiceSecondsUsed = parseInt(await redis.get(usageKey) || '0', 10);
    } else {
      if (global.voiceUsageCache) {
        voiceSecondsUsed = global.voiceUsageCache.get(usageKey) || 0;
      }
    }

    userRecord.voice_seconds_used = voiceSecondsUsed;

    return NextResponse.json({ success: true, stats: userRecord });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
