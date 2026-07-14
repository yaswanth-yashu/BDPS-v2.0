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

// GET: List users with dynamic filtering (role, search, onboarding)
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
    const FRAPPE_URL = process.env.FRAPPE_URL || 'http://lms.localhost:8000';

    // Proactively ensure new custom fields are registered in Frappe database on load
    try {
      const patchCode = `
import frappe
try:
    exec(open('/workspace/add_user_fields.py').read())
except Exception as e:
    print("Schema patch error:", str(e))
`;
      const patchHeaders = { 'Content-Type': 'application/json' };
      if (FRAPPE_URL.includes('localhost') || FRAPPE_URL.includes('127.0.0.1') || FRAPPE_URL.includes('backend')) {
        patchHeaders['Host'] = 'lms.localhost';
      }
      await fetch(`${FRAPPE_URL}/api/method/lms.lms.api.execute_py`, {
        method: 'POST',
        headers: patchHeaders,
        body: JSON.stringify({ code: patchCode }),
      });
    } catch (e) {
      console.warn('[Admin Users API] Auto-schema patch failed:', e.message);
    }

    const url = new URL(request.url);
    const roleFilter = url.searchParams.get('role') || '';
    const searchQuery = url.searchParams.get('q') || '';
    const onboardingFilter = url.searchParams.get('onboarding'); // '0' or '1'

    const db = frappePool();

    // Check if details are requested for a specific student (loads enrollments & courses)
    const emailParam = url.searchParams.get('email');
    if (emailParam) {
      const [userRows] = await db.query(
        `SELECT DISTINCT u.name, u.email, u.first_name, u.last_name, u.creation, 
               u.location, u.mode, u.career_goal, u.background, u.onboarding_complete,
               u.highest_qualification, u.passing_year, u.institution, u.dob, u.gender
        FROM \`tabUser\` u
        WHERE u.email = ? LIMIT 1`,
        [emailParam]
      );

      if (!userRows || userRows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      // Fetch all published courses
      const [allCourses] = await db.query(
        `SELECT name, title, category FROM \`tabLMS Course\` WHERE published = 1`
      );

      // Fetch student's active enrollments
      const [enrollmentRows] = await db.query(
        `SELECT course FROM \`tabLMS Enrollment\` WHERE member = ?`,
        [emailParam]
      );
      const userCourses = enrollmentRows.map(row => row.course);

      return NextResponse.json({
        success: true,
        user: userRows[0],
        allCourses: allCourses || [],
        userCourses: userCourses || []
      });
    }

    let query = `
      SELECT DISTINCT u.name, u.email, u.first_name, u.last_name, u.creation, 
             u.location, u.mode, u.career_goal, u.background, u.onboarding_complete,
             u.highest_qualification, u.passing_year, u.institution, u.dob, u.gender
      FROM \`tabUser\` u
    `;
    const conditions = [];
    const params = [];

    // Join with tabHas Role if filtering by role
    if (roleFilter) {
      query += `
        INNER JOIN \`tabHas Role\` r ON r.parent = u.name AND r.role = ?
      `;
      // Map friendly query values to standard Frappe System Roles
      const mappedRole = roleFilter === 'Student' ? 'LMS Student' : 
                         roleFilter === 'Instructor' ? 'LMS Instructor' : 
                         'Administrator';
      params.push(mappedRole);
    }

    if (searchQuery) {
      conditions.push(`(u.email LIKE ? OR u.first_name LIKE ? OR u.last_name LIKE ?)`);
      const val = `%${searchQuery}%`;
      params.push(val, val, val);
    }

    if (onboardingFilter !== null && onboardingFilter !== undefined && onboardingFilter !== '') {
      conditions.push(`u.onboarding_complete = ?`);
      params.push(parseInt(onboardingFilter));
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY u.creation DESC LIMIT 200`;

    const [users] = await db.query(query, params);

    return NextResponse.json({ success: true, users });
  } catch (err) {
    console.error('[Admin Users GET API Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}

// PUT: Update custom student profile fields and reset passwords securely in Frappe
export async function PUT(request) {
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
    const body = await request.json();
    const { 
      email, location, mode, career_goal, background, onboarding_complete, password,
      highest_qualification, passing_year, institution, dob, gender, enrolled_courses
    } = body;

    if (!email) {
      return NextResponse.json({ error: 'Missing user email identifier.' }, { status: 400 });
    }

    const FRAPPE_URL = process.env.FRAPPE_URL || 'http://lms.localhost:8000';

    // 2. Build Python script to execute profile update, password reset, and course sync natively in Frappe
    const pythonCode = `
import frappe
from frappe.utils.password import update_password
import json

email = ${JSON.stringify(email)}
location = ${JSON.stringify(location || '')}
mode = ${JSON.stringify(mode || 'Online')}
career_goal = ${JSON.stringify(career_goal || '')}
background = ${JSON.stringify(background || '')}
onboarding_complete = ${onboarding_complete ? 1 : 0}
password = ${JSON.stringify(password || '')}
highest_qualification = ${JSON.stringify(highest_qualification || '')}
passing_year = ${JSON.stringify(passing_year || '')}
institution = ${JSON.stringify(institution || '')}
dob = ${JSON.stringify(dob || '')}
gender = ${JSON.stringify(gender || 'Male')}
enrolled_courses = ${JSON.stringify(enrolled_courses || [])}

try:
    if frappe.db.exists("User", email):
        user = frappe.get_doc("User", email)
        user.location = location
        user.mode = mode
        user.career_goal = career_goal
        user.background = background
        user.onboarding_complete = onboarding_complete
        user.highest_qualification = highest_qualification
        user.passing_year = passing_year
        user.institution = institution
        user.dob = dob if dob else None
        user.gender = gender
        user.save(ignore_permissions=True)
        
        # Sync LMS Course Enrollments
        current_enrs = frappe.get_all("LMS Enrollment", filters={"member": email}, fields=["name", "course"])
        current_courses = {e.course: e.name for e in current_enrs}
        
        # Unenroll removed courses
        for course_id, doc_name in current_courses.items():
            if course_id not in enrolled_courses:
                frappe.delete_doc("LMS Enrollment", doc_name, ignore_permissions=True)
                
        # Enroll newly added courses
        for course_id in enrolled_courses:
            if course_id not in current_courses:
                new_enr = frappe.get_doc({
                    "doctype": "LMS Enrollment",
                    "course": course_id,
                    "member": email
                })
                new_enr.insert(ignore_permissions=True)
        
        if password:
            update_password(user=email, pwd=password, logout_all_sessions=False)
            
        frappe.db.commit()
        print(json.dumps({"success": True}))
    else:
        print(json.dumps({"success": False, "error": "User does not exist"}))
except Exception as e:
    print(json.dumps({"success": False, "error": str(e)}))
`;

    // 3. Post to whitelisted execute_py endpoint
    const frappeHeaders = { 'Content-Type': 'application/json' };
    if (FRAPPE_URL.includes('localhost') || FRAPPE_URL.includes('127.0.0.1') || FRAPPE_URL.includes('backend')) {
      frappeHeaders['Host'] = 'lms.localhost';
    }

    const res = await fetch(`${FRAPPE_URL}/api/method/lms.lms.api.execute_py`, {
      method: 'POST',
      headers: frappeHeaders,
      body: JSON.stringify({ code: pythonCode }),
    });

    const resText = await res.text();
    let data;
    try {
      data = JSON.parse(resText);
    } catch (e) {
      console.error('[Admin Users PUT JSON Parse Error] Raw text:', resText);
      throw new Error(`Frappe returned non-JSON response (status ${res.status}).`);
    }

    if (!res.ok) {
      throw new Error(data.message?.error || 'Failed to execute profile update.');
    }

    // Parse whitelisted python output
    const executionResultStr = data.message?.output || '';
    let result = { success: false, error: 'Empty output from script.' };
    const jsonStart = executionResultStr.indexOf('{"success"');
    if (jsonStart !== -1) {
      result = JSON.parse(executionResultStr.substring(jsonStart).trim());
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to update user profile.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'User profile updated successfully.' });
  } catch (err) {
    console.error('[Admin Users PUT API Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: 'Missing user email identifier.' }, { status: 400 });
    }

    const FRAPPE_URL = process.env.FRAPPE_URL || 'http://lms.localhost:8000';

    const pythonCode = `
import frappe
import json

email = ${JSON.stringify(email)}

try:
    if frappe.db.exists("User", email):
        # 1. Delete all course enrollments
        enrollments = frappe.get_all("LMS Enrollment", filters={"member": email}, fields=["name"])
        for e in enrollments:
            frappe.delete_doc("LMS Enrollment", e.name, ignore_permissions=True)
            
        # 2. Delete the User doc
        frappe.delete_doc("User", email, ignore_permissions=True)
        frappe.db.commit()
        print(json.dumps({"success": True}))
    else:
        print(json.dumps({"success": False, "error": "User does not exist"}))
except Exception as e:
    print(json.dumps({"success": False, "error": str(e)}))
`;

    const frappeHeaders = { 'Content-Type': 'application/json' };
    if (FRAPPE_URL.includes('localhost') || FRAPPE_URL.includes('127.0.0.1') || FRAPPE_URL.includes('backend')) {
      frappeHeaders['Host'] = 'lms.localhost';
    }

    const res = await fetch(`${FRAPPE_URL}/api/method/lms.lms.api.execute_py`, {
      method: 'POST',
      headers: frappeHeaders,
      body: JSON.stringify({ code: pythonCode }),
    });

    const resText = await res.text();
    let data;
    try {
      data = JSON.parse(resText);
    } catch (e) {
      console.error('[Admin Users DELETE JSON Parse Error] Raw text:', resText);
      throw new Error(`Frappe returned non-JSON response (status ${res.status}).`);
    }

    if (!res.ok) {
      throw new Error(data.message?.error || 'Failed to execute user deletion.');
    }

    const executionResultStr = data.message?.output || '';
    let result = { success: false, error: 'Empty output from script.' };
    const jsonStart = executionResultStr.indexOf('{"success"');
    if (jsonStart !== -1) {
      result = JSON.parse(executionResultStr.substring(jsonStart).trim());
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to delete user.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'User deleted successfully.' });
  } catch (err) {
    console.error('[Admin Users DELETE API Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      email, first_name, last_name, role, password, 
      location, mode, career_goal, background 
    } = body;

    if (!email || !first_name || !role || !password) {
      return NextResponse.json({ error: 'Missing required fields (email, first_name, role, password).' }, { status: 400 });
    }

    const FRAPPE_URL = process.env.FRAPPE_URL || 'http://lms.localhost:8000';

    const pythonCode = `
import frappe
from frappe.utils.password import update_password
import json

email = ${JSON.stringify(email)}
first_name = ${JSON.stringify(first_name)}
last_name = ${JSON.stringify(last_name || '')}
role = ${JSON.stringify(role)}
password = ${JSON.stringify(password)}
location = ${JSON.stringify(location || '')}
mode = ${JSON.stringify(mode || 'Online')}
career_goal = ${JSON.stringify(career_goal || '')}
background = ${JSON.stringify(background || '')}

try:
    if frappe.db.exists("User", email):
        print(json.dumps({"success": False, "error": "A user with this email already exists."}))
    else:
        user = frappe.new_doc("User")
        user.email = email
        user.first_name = first_name
        user.last_name = last_name
        user.send_welcome_email = 0
        user.location = location
        user.mode = mode
        user.career_goal = career_goal
        user.background = background
        user.onboarding_complete = 0
        
        # Assign roles
        roles = ["LMS User"]
        if role == 'Student':
            roles.append("LMS Student")
        elif role == 'Instructor':
            roles.append("LMS Instructor")
        elif role == 'Admin':
            roles.append("System Manager")
            roles.append("LMS Administrator")
            
        for r in roles:
            user.append("roles", {
                "role": r
            })
            
        user.insert(ignore_permissions=True)
        
        if password:
            update_password(user=email, pwd=password, logout_all_sessions=False)
            
        frappe.db.commit()
        print(json.dumps({"success": True}))
except Exception as e:
    print(json.dumps({"success": False, "error": str(e)}))
`;

    const frappeHeaders = { 'Content-Type': 'application/json' };
    if (FRAPPE_URL.includes('localhost') || FRAPPE_URL.includes('127.0.0.1') || FRAPPE_URL.includes('backend')) {
      frappeHeaders['Host'] = 'lms.localhost';
    }

    const res = await fetch(`${FRAPPE_URL}/api/method/lms.lms.api.execute_py`, {
      method: 'POST',
      headers: frappeHeaders,
      body: JSON.stringify({ code: pythonCode }),
    });

    const resText = await res.text();
    let data;
    try {
      data = JSON.parse(resText);
    } catch (e) {
      console.error('[Admin Users POST JSON Parse Error] Raw text:', resText);
      throw new Error(`Frappe returned non-JSON response (status ${res.status}).`);
    }

    if (!res.ok) {
      throw new Error(data.message?.error || 'Failed to execute user creation.');
    }

    const executionResultStr = data.message?.output || '';
    let result = { success: false, error: 'Empty output from script.' };
    const jsonStart = executionResultStr.indexOf('{"success"');
    if (jsonStart !== -1) {
      result = JSON.parse(executionResultStr.substring(jsonStart).trim());
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to create user.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'User created successfully.' });
  } catch (err) {
    console.error('[Admin Users POST API Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}
