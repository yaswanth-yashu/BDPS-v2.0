import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { verifyJwt } from '@/lib/auth';

// Frappe DB connection — tabSessions, tabHas Role, tabLMS Lead all live here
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

// ponytail: singleton pool per process — fine for Next.js server lifecycle
let _frappePool = null;
function frappePool() {
  if (!_frappePool) _frappePool = getFrappePool();
  return _frappePool;
}

async function verifyAdminRole(request) {
  // 1. Get token from cookies or Authorization header
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token) {
    const auth = request.headers.get('Authorization');
    if (auth?.startsWith('Bearer ')) token = auth.substring(7);
  }

  console.log('[Leads Auth Debug] Extracted JWT token:', token ? 'Present' : 'Null');
  if (!token) {
    console.log('[Leads Auth Debug] Access Denied: No JWT token found in cookies or headers.');
    return null;
  }

  const payload = verifyJwt(token);
  if (!payload) {
    console.log('[Leads Auth Debug] Access Denied: Invalid or expired JWT signature.');
    return null;
  }

  console.log('[Leads Auth Debug] Authenticated user role:', payload.role);
  if (payload.role !== 'Administrator') {
    console.log('[Leads Auth Debug] Access Denied: User role is not Administrator.');
    return null;
  }

  return payload.email || payload.user_id;
}

export async function GET(request) {
  const adminEmail = await verifyAdminRole(request);
  if (!adminEmail) {
    return NextResponse.json({ error: 'Unauthorized: Administrator access required' }, { status: 403 });
  }

  try {
    const db = frappePool();
    let dbLeads = [];
    try {
      const [rows] = await db.query('SELECT * FROM `tabLMS Lead` ORDER BY creation DESC');
      dbLeads = rows;
    } catch (e) {
      console.warn('[leads] Could not query tabLMS Lead:', e.message);
    }

    const memoryOnlyLeads = (global.leadsBackup || []).filter(l => !l.saved_to_db);
    const combined = [...dbLeads, ...memoryOnlyLeads];

    return NextResponse.json({ success: true, count: combined.length, leads: combined });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to retrieve leads', message: err.message }, { status: 500 });
  }
}
