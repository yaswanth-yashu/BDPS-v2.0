import { NextResponse } from 'next/server';
import crypto from 'crypto';
import mysql from 'mysql2/promise';

const FRAPPE_URL = process.env.FRAPPE_URL || 'http://backend:8000';
const SECRET = process.env.JWT_SECRET || process.env.ENCRYPTION_KEY || '8kAnz-VWclIhMghrU8g_39K2setlLtLR_9PJL1BjRxY=';

function getFrappePool() {
  return mysql.createPool({
    host:     process.env.DB_HOST || '127.0.0.1',
    port:     parseInt(process.env.DB_PORT || '4000'),
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123',
    database: process.env.FRAPPE_DB_NAME || 'frappe_db',
    ssl:      process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined,
    waitForConnections: true,
    connectionLimit: 5,
  });
}

let _frappePool = null;
function frappePool() {
  if (!_frappePool) _frappePool = getFrappePool();
  return _frappePool;
}

function signJwt(payload) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body   = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig    = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

export async function POST(request) {
  let usr = '';
  let pwd = '';
  try {
    const body = await request.json();
    usr = body.usr;
    pwd = body.pwd;
    if (!usr || !pwd) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    // Forward to Frappe backend (server-to-server, no CORS issue)
    const frappeHeaders = { 'Content-Type': 'application/json' };
    if (FRAPPE_URL.includes('localhost') || FRAPPE_URL.includes('127.0.0.1') || FRAPPE_URL.includes('backend')) {
      frappeHeaders['Host'] = 'lms.localhost';
    }

    const frappeRes = await fetch(`${FRAPPE_URL}/api/method/login`, {
      method: 'POST',
      headers: frappeHeaders,
      body: JSON.stringify({ usr, pwd }),
    });

    const data = await frappeRes.json();

    if (!frappeRes.ok || (data.message !== 'Logged In' && data.message !== 'No App')) {
      return NextResponse.json(
        { error: data.message || 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Extract sid from the Set-Cookie header returned by Frappe
    const setCookieHeader = frappeRes.headers.get('set-cookie') || '';
    const sidMatch = setCookieHeader.match(/\bsid=([^;,\s]+)/);
    const sid = sidMatch ? sidMatch[1] : null;

    if (!sid || sid === 'Guest') {
      return NextResponse.json({ error: 'Session not established by backend' }, { status: 401 });
    }

    const role = (usr === 'Administrator' || usr === 'admin@lms.com') ? 'Administrator' : 'Student';
    
    // Look up onboarding status from direct database
    let onboarding_complete = 1; // default to complete for admins
    if (role === 'Student') {
      try {
        const db = frappePool();
        const [userRows] = await db.query(
          'SELECT `onboarding_complete` FROM `tabUser` WHERE `name` = ? OR `email` = ? LIMIT 1',
          [usr, usr]
        );
        if (userRows && userRows.length > 0) {
          onboarding_complete = (userRows[0].onboarding_complete == 1 || userRows[0].onboarding_complete === true) ? 1 : 0;
        } else {
          onboarding_complete = 0;
        }
      } catch (err) {
        console.error('[Login Onboarding Check Error]:', err.message);
        onboarding_complete = 0;
      }
    }

    const token = signJwt({
      user_id: usr,
      email: usr,
      role: role,
      onboarding_complete,
      exp: Math.floor(Date.now() / 1000) + 86400, // 24 hours
    });

    // Build response and set sid cookie on localhost:3000 directly
    const response = NextResponse.json({
      message: data.message,
      sid,
      token,
      onboarding_complete,
      full_name: data.full_name || usr,
      user_id: data.user_id || usr,
    });

    response.cookies.set('sid', sid, {
      path: '/',
      maxAge: 86400,
      sameSite: 'lax',
      httpOnly: false, // must be readable by JS for LayoutWrapper sync
      secure: false,   // local dev is HTTP
    });

    response.cookies.set('next_jwt_token', token, {
      path: '/',
      maxAge: 86400,
      sameSite: 'lax',
      httpOnly: false,
      secure: false,
    });

    return response;
  } catch (err) {
    console.error('[Login Proxy] Error:', err);

    // If the backend request fails (e.g. connection refused), fall back to local credentials
    if (usr === 'admin@lms.com' && pwd === 'admin123') {
      const token = signJwt({
        user_id: 'admin@lms.com',
        email: 'admin@lms.com',
        role: 'Administrator',
        exp: Math.floor(Date.now() / 1000) + 86400, // 24 hours
      });

      const response = NextResponse.json({
        message: 'Logged In',
        sid: 'offline_admin_session',
        token,
        full_name: 'Administrator',
        user_id: 'admin@lms.com',
      });

      response.cookies.set('sid', 'offline_admin_session', {
        path: '/',
        maxAge: 86400,
        sameSite: 'lax',
        httpOnly: false,
        secure: false,
      });

      response.cookies.set('next_jwt_token', token, {
        path: '/',
        maxAge: 86400,
        sameSite: 'lax',
        httpOnly: false,
        secure: false,
      });

      return response;
    }

    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}
