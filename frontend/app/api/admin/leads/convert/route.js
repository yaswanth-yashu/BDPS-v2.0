import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/auth';

const FRAPPE_URL = process.env.FRAPPE_URL || 'http://backend:8000';

export async function POST(request) {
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
    const { lead_id, email, full_name, course_id, mode, location, password, status = 'Converted' } = body;

    if (status === 'Converted' && (!email || !password)) {
      return NextResponse.json({ error: 'Email and password are required for conversion.' }, { status: 400 });
    }

    // 2. Build Python snippet to execute in the container context
    const pythonCode = `
import frappe
from frappe.utils.password import update_password
import json

lead_id = ${JSON.stringify(lead_id)}
email = ${JSON.stringify(email)}
full_name = ${JSON.stringify(full_name || '')}
course_id = ${JSON.stringify(course_id)}
mode = ${JSON.stringify(mode || 'Online')}
location = ${JSON.stringify(location || '')}
password = ${JSON.stringify(password)}
status = ${JSON.stringify(status)}

try:
    if status != "Converted":
        # Just update lead status
        if lead_id and frappe.db.exists("LMS Lead", lead_id):
            lead = frappe.get_doc("LMS Lead", lead_id)
            lead.status = status
            lead.save(ignore_permissions=True)
            frappe.db.commit()
            print(json.dumps({"success": True}))
    else:
        names = full_name.split(" ", 1)
        first_name = names[0]
        last_name = names[1] if len(names) > 1 else ""

        # Create user
        user_exists = frappe.db.exists("User", email)
        if not user_exists:
            user = frappe.get_doc({
                "doctype": "User",
                "email": email,
                "first_name": first_name,
                "last_name": last_name,
                "enabled": 1,
                "send_welcome_email": 0,
                "location": location,
                "mode": mode,
                "onboarding_complete": 0
            })
            user.insert(ignore_permissions=True)
            for role in ["LMS Student"]:
                if frappe.db.exists("Role", role):
                    user.add_roles(role)
        else:
            user = frappe.get_doc("User", email)
            user.location = location
            user.mode = mode
            user.save(ignore_permissions=True)

        # Set password
        update_password(user=email, pwd=password, logout_all_sessions=False)

        # Enroll course
        if course_id:
            enrollment_exists = frappe.db.exists("LMS Enrollment", {"course": course_id, "member": email})
            if not enrollment_exists:
                enrollment = frappe.get_doc({
                    "doctype": "LMS Enrollment",
                    "course": course_id,
                    "member": email
                })
                enrollment.insert(ignore_permissions=True)

        # Update Lead status
        if lead_id and frappe.db.exists("LMS Lead", lead_id):
            lead = frappe.get_doc("LMS Lead", lead_id)
            lead.status = "Converted"
            lead.save(ignore_permissions=True)

        frappe.db.commit()
        print(json.dumps({"success": True}))
except Exception as e:
    print(json.dumps({"success": False, "error": str(e)}))
`;

    // 3. Post snippet to whitelisted API runner
    const frappeHeaders = { 
      'Content-Type': 'application/json',
      'X-Internal-Token': process.env.INTERNAL_SERVICE_TOKEN || ''
    };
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
      console.error('[Lead Conversion Error] Frappe returned non-JSON response:', resText);
      throw new Error(`Frappe returned non-JSON response (status ${res.status}). See server console logs.`);
    }

    if (!res.ok) {
      throw new Error(`Frappe returned status ${res.status}: ${JSON.stringify(data)}`);
    }

    // If execute_py encountered a Python compilation/runtime exception
    if (data.message && data.message.error) {
      console.error('[Lead Conversion Python Error]:', data.message.error, data.message.traceback);
      return NextResponse.json({ 
        error: data.message.error, 
        message: data.message.traceback || data.message.error 
      }, { status: 500 });
    }

    // Parse whitelisted python execution output
    const executionResultStr = data.message?.output || '';
    let result = { success: false, error: 'Empty output from script execution.' };
    try {
      // Find JSON block in stdout output
      const jsonStart = executionResultStr.indexOf('{"success"');
      if (jsonStart !== -1) {
        result = JSON.parse(executionResultStr.substring(jsonStart).trim());
      } else if (data.message?.result) {
        result = { success: true, message: data.message.result };
      }
    } catch (e) {
      console.error('[Lead Conversion JSON Parse error]:', e, 'Raw output:', executionResultStr);
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Conversion failed.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, email, password });
  } catch (err) {
    console.error('[Lead Conversion Error]:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}
