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
  // 1. Verify caller is Administrator
  const authHeader = request.headers.get('Authorization');
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized: Missing session token.' }, { status: 401 });
  }

  const payload = verifyJwt(token);
  if (!payload || payload.role !== 'Administrator') {
    return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
  }

  try {
    const db = frappePool();

    // 2. Fetch counts in parallel
    const [
      [coursesCountRes],
      [batchesCountRes],
      [studentsCountRes],
      [leadsCountRes],
      [convertedLeadsCountRes]
    ] = await Promise.all([
      db.query("SELECT COUNT(*) AS count FROM `tabLMS Course`"),
      db.query("SELECT COUNT(*) AS count FROM `tabLMS Batch`"),
      db.query("SELECT COUNT(DISTINCT parent) AS count FROM `tabHas Role` WHERE role = 'LMS Student'"),
      db.query("SELECT COUNT(*) AS count FROM `tabLMS Lead`"),
      db.query("SELECT COUNT(*) AS count FROM `tabLMS Lead` WHERE status = 'Converted'")
    ]);

    // 3. Fetch recent lead events
    const [recentLeads] = await db.query(
      "SELECT name, full_name, email, status, creation FROM `tabLMS Lead` ORDER BY creation DESC LIMIT 5"
    );

    // 4. Fetch recent enrollments
    const [recentEnrollments] = await db.query(
      "SELECT name, member, course, creation FROM `tabLMS Enrollment` ORDER BY creation DESC LIMIT 5"
    );

    // Compile recent activities list
    const activities = [];
    
    recentLeads.forEach(l => {
      activities.push({
        id: `lead-${l.name}`,
        type: l.status === 'Converted' ? 'conversion' : 'lead',
        title: l.status === 'Converted' ? 'Lead Converted' : 'New CRM Lead',
        desc: `${l.full_name} (${l.email}) is currently ${l.status.toLowerCase()}`,
        time: l.creation
      });
    });

    recentEnrollments.forEach(e => {
      activities.push({
        id: `enroll-${e.name}`,
        type: 'enrollment',
        title: 'New Student Enrollment',
        desc: `${e.member} enrolled in ${e.course}`,
        time: e.creation
      });
    });

    // Sort combined activities by date descending
    activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    return NextResponse.json({
      success: true,
      stats: {
        courses: coursesCountRes[0]?.count || 0,
        batches: batchesCountRes[0]?.count || 0,
        students: studentsCountRes[0]?.count || 0,
        leads: leadsCountRes[0]?.count || 0,
        convertedLeads: convertedLeadsCountRes[0]?.count || 0
      },
      activities: activities.slice(0, 8)
    });

  } catch (err) {
    console.error('[Admin Statistics API Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}
