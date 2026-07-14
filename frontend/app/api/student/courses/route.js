import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/auth';
import mysql from 'mysql2/promise';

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

export async function GET(request) {
  // 1. Verify token
  const authHeader = request.headers.get('Authorization');
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: Session token missing.' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (!payload) {
    return NextResponse.json({ error: 'Unauthorized: Invalid token session.' }, { status: 403 });
  }

  const email = payload.email || payload.user_id;

  try {
    const db = frappePool();

    // 2. Perform SQL query joining LMS Course and LMS Enrollment
    const [courses] = await db.query(
      `SELECT c.* FROM \`tabLMS Course\` c
       INNER JOIN \`tabLMS Enrollment\` e ON e.course = c.name
       WHERE e.member = ?`,
      [email]
    );

    console.log(`[Student Courses] Fetched ${courses.length} enrolled courses for: ${email}`);

    return NextResponse.json({ success: true, courses });
  } catch (err) {
    console.error('[Student Courses Error]:', err);
    return NextResponse.json({ error: 'Failed to fetch enrolled courses', message: err.message }, { status: 500 });
  }
}
