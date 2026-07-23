import { NextResponse } from 'next/server';
import mysql from 'mysql2/promise';
import { verifyJwt } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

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
  // Get token from cookie or Authorization header
  const authHeader = request.headers.get('Authorization');
  let token = request.cookies.get('next_jwt_token')?.value;
  if (!token && authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  }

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

    let persistedOfflineLeads = [];
    try {
      const fallbackPath = path.join('/app/scratch', 'failed_leads.json');
      if (fs.existsSync(fallbackPath)) {
        persistedOfflineLeads = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
      }
    } catch (e) {
      console.warn('[leads] Could not read failed_leads.json:', e.message);
    }

    const memoryOnlyLeads = (global.leadsBackup || []).filter(l => !l.saved_to_db);
    
    // Combine and deduplicate offline leads
    const allOffline = [...memoryOnlyLeads, ...persistedOfflineLeads];
    const uniqueOfflineMap = new Map();
    for (const lead of allOffline) {
      const key = lead.name || lead.id || lead.email;
      uniqueOfflineMap.set(key, lead);
    }
    
    // Exclude any offline leads that have since successfully saved to the database
    const dbKeys = new Set(dbLeads.map(l => l.name || l.id));
    const finalOffline = Array.from(uniqueOfflineMap.values()).filter(l => {
      const key = l.name || l.id;
      return !dbKeys.has(key);
    });

    const combined = [...dbLeads, ...finalOffline];

    return NextResponse.json({ success: true, count: combined.length, leads: combined });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to retrieve leads', message: err.message }, { status: 500 });
  }
}

function generateName() {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let name = '';
  for (let i = 0; i < 10; i++) {
    name += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return name;
}

export async function POST(request) {
  const adminEmail = await verifyAdminRole(request);
  if (!adminEmail) {
    return NextResponse.json({ error: 'Unauthorized: Administrator access required' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { full_name, email, phone, interested_course, location, mode, message, status } = body;

    if (!full_name || !email) {
      return NextResponse.json({ error: 'Full name and email are required.' }, { status: 400 });
    }

    const db = frappePool();
    const name = generateName();
    const creation = new Date().toISOString().slice(0, 19).replace('T', ' ');

    await db.query(
      `INSERT INTO \`tabLMS Lead\` 
       (name, creation, modified, modified_by, owner, docstatus, idx, 
        full_name, email, phone, interested_course, location, mode, message, status)
       VALUES (?, ?, ?, 'Administrator', 'Administrator', 0, 0, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, creation, creation,
        full_name, email, phone || null, interested_course || null, location || null, mode || 'Online', message || null, status || 'Pending'
      ]
    );

    return NextResponse.json({ success: true, name });
  } catch (err) {
    console.error('[Add Lead API Error]:', err);
    return NextResponse.json({ error: 'Failed to add lead', message: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const adminEmail = await verifyAdminRole(request);
  if (!adminEmail) {
    return NextResponse.json({ error: 'Unauthorized: Administrator access required' }, { status: 403 });
  }

  try {
    const url = new URL(request.url);
    const name = url.searchParams.get('id');

    if (!name) {
      return NextResponse.json({ error: 'Missing lead ID parameter.' }, { status: 400 });
    }

    const db = frappePool();
    await db.query('DELETE FROM `tabLMS Lead` WHERE name = ?', [name]);

    return NextResponse.json({ success: true, message: 'Lead successfully deleted.' });
  } catch (err) {
    console.error('[Delete Lead API Error]:', err);
    return NextResponse.json({ error: 'Failed to delete lead', message: err.message }, { status: 500 });
  }
}
