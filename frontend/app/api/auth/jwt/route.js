import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { frappePool } from '@/lib/db';

const SECRET = process.env.JWT_SECRET || process.env.ENCRYPTION_KEY || '8kAnz-VWclIhMghrU8g_39K2setlLtLR_9PJL1BjRxY=';

function signJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body   = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig    = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

export async function GET(request) {
  try {
    // Read sid from cookie (set by /api/auth/login proxy) or query param fallback
    const cookieHeader = request.headers.get('cookie') || '';
    const { searchParams } = new URL(request.url);
    let sid = searchParams.get('sid');
    if (!sid) {
      const m = cookieHeader.match(/\bsid=([^;,\s]+)/);
      if (m) sid = m[1];
    }

    if (!sid || sid === 'Guest') {
      return NextResponse.json({ error: 'No active session' }, { status: 401 });
    }

    // Validate session and get user from DB (same DB used for leads auth)
    const [rows] = await frappePool.query(
      'SELECT `user` FROM `tabSessions` WHERE `sid` = ? LIMIT 1',
      [sid]
    );
    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'Session not found or expired' }, { status: 401 });
    }

    const userId = rows[0].user;
    if (!userId || userId === 'Guest') {
      return NextResponse.json({ error: 'Guest sessions not allowed' }, { status: 401 });
    }

    const token = signJwt({
      user_id: userId,
      tenant_id: 'default',
      exp: Math.floor(Date.now() / 1000) + 3600,
    });

    return NextResponse.json({ token });
  } catch (err) {
    console.error('[JWT Route] Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
