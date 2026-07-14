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

export async function POST(request) {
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
    const body = await request.json();
    const { 
      location, mode, career_goal, background,
      highest_qualification, passing_year, institution, dob, gender 
    } = body;

    // 2. Perform database update
    const db = frappePool();
    const [result] = await db.query(
      `UPDATE \`tabUser\` 
       SET location = ?, mode = ?, career_goal = ?, background = ?, onboarding_complete = 1,
           highest_qualification = ?, passing_year = ?, institution = ?, dob = ?, gender = ?
       WHERE name = ?`,
      [
        location || '',
        mode || 'Online',
        career_goal || '',
        background || '',
        highest_qualification || '',
        passing_year || '',
        institution || '',
        dob || null,
        gender || 'Male',
        email
      ]
    );

    console.log(`[Student Onboarding] Updated user ${email} in database. Rows affected:`, result.affectedRows);

    return NextResponse.json({ success: true, message: 'Onboarding data saved successfully.' });
  } catch (err) {
    console.error('[Student Onboarding Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}

export async function GET(request) {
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
    const [rows] = await db.query(
      `SELECT name, email, full_name, user_image,
              location, mode, career_goal, background,
              highest_qualification, passing_year, institution, dob, gender
       FROM \`tabUser\`
       WHERE name = ? LIMIT 1`,
      [email]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: rows[0] });
  } catch (err) {
    console.error('[Student Profile GET Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}
