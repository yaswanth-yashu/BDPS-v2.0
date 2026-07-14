import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { frappePool } from '@/lib/db';

// Ensure a global in-memory backup list exists for leads in case database table is missing or offline
if (!global.leadsBackup) {
  global.leadsBackup = [];
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { full_name, email, phone, interested_course, message, location, mode } = body;

    // Validation
    if (!full_name || !email || !phone) {
      return NextResponse.json({ error: 'Missing required fields (full_name, email, phone)' }, { status: 400 });
    }

    const leadId = crypto.randomUUID();
    const now = new Date();
    const formattedDate = now.toISOString().slice(0, 19).replace('T', ' ');

    let dbSuccess = false;
    let dbError = null;

    try {
      // Attempt SQL insert to TiDB table tabLMS Lead (using frappePool)
      const query = `
        INSERT INTO \`tabLMS Lead\` (
          name, creation, modified, modified_by, owner, docstatus, idx,
          full_name, email, phone, interested_course, message, status, payment_collected,
          location, mode
        ) VALUES (?, ?, ?, 'Administrator', 'Guest', 0, 0, ?, ?, ?, ?, ?, 'Pending', 0.0, ?, ?)
      `;

      await frappePool.query(query, [
        leadId,
        formattedDate,
        formattedDate,
        full_name,
        email,
        phone,
        interested_course || 'General Inquiry',
        message || '',
        location || '',
        mode || 'Online'
      ]);

      dbSuccess = true;
    } catch (err) {
      dbError = err.message;
      console.warn('Database write failed, writing to in-memory backup instead:', err);
    }

    // Save to global in-memory cache as fallback
    const leadRecord = {
      id: leadId,
      full_name,
      email,
      phone,
      interested_course: interested_course || 'General Inquiry',
      message: message || '',
      location: location || '',
      mode: mode || 'Online',
      status: 'Pending',
      created_at: formattedDate,
      saved_to_db: dbSuccess
    };

    global.leadsBackup.push(leadRecord);

    return NextResponse.json({
      success: true,
      lead_id: leadId,
      saved_to_db: dbSuccess,
      error_info: dbError
    });
  } catch (err) {
    console.error('Lead capture API error:', err);
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 });
  }
}

export async function GET() {
  // Returns all captured leads (useful for admin leads panel integration verification)
  try {
    let dbLeads = [];
    try {
      const [rows] = await frappePool.query('SELECT * FROM `tabLMS Lead` ORDER BY creation DESC');
      dbLeads = rows;
    } catch (e) {
      console.warn('Could not query leads table, returning memory cache:', e);
    }

    // Merge database leads with in-memory backups
    const memoryOnlyLeads = global.leadsBackup.filter(mLead => !mLead.saved_to_db);
    const combined = [...dbLeads, ...memoryOnlyLeads];

    return NextResponse.json({
      success: true,
      count: combined.length,
      leads: combined
    });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to retrieve leads', message: err.message }, { status: 500 });
  }
}
