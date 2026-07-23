import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/auth';

const FRAPPE_URL = process.env.FRAPPE_URL || 'http://lms.localhost:8000';

// Python code that runs inside the Frappe container:
//  1. Executes patch_api.py (updates apps/lms/lms/lms/api.py on disk)
//  2. Reloads the module so changes are live immediately (dev mode / single worker)
const SYNC_CODE = `
import subprocess
r = subprocess.run(
    ['python3', '/workspace/patch_api.py'],
    capture_output=True, text=True, timeout=60
)
import importlib
try:
    import lms.lms.api as _api
    importlib.reload(_api)
    reload_status = 'module reloaded'
except Exception as re:
    reload_status = 'reload skipped: ' + str(re)
result = (r.stdout or '') + (r.stderr or '') + '\\n[' + reload_status + ']'
`.trim();

export async function POST(request) {
  // 1. Auth — admin only
  const authHeader = request.headers.get('Authorization');
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const payload = verifyJwt(token);
  if (!payload || payload.role !== 'Administrator') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  // 2. Call Frappe's execute_py endpoint (runs inside the Frappe container)
  try {
    const url = `${FRAPPE_URL}/api/method/lms.lms.api.execute_py`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'X-Internal-Token': process.env.INTERNAL_SERVICE_TOKEN || ''
      },
      body: JSON.stringify({ code: SYNC_CODE }),
      signal: AbortSignal.timeout(70_000)
    });

    const data = await res.json();
    // Frappe wraps the return value in data.message
    const msg = data?.message || data;
    const output = (typeof msg === 'object'
      ? (msg.result || JSON.stringify(msg))
      : String(msg || ''));

    const success = output.includes('Patched') || output.includes('✅') || res.ok;
    return NextResponse.json({ success, output });
  } catch (err) {
    return NextResponse.json({ success: false, output: err.message }, { status: 500 });
  }
}

