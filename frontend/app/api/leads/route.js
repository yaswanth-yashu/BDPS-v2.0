import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { frappePool } from '@/lib/db';
import fs from 'fs';
import path from 'path';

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

    // Cap the memory buffer size to 200 to prevent OOM memory leak crashes
    global.leadsBackup.push(leadRecord);
    if (global.leadsBackup.length > 200) {
      global.leadsBackup.shift();
    }

    // Persist failed leads to host-mapped persistent JSON file in scratch directory
    if (!dbSuccess) {
      try {
        const scratchDir = '/app/scratch';
        const fallbackPath = path.join(scratchDir, 'failed_leads.json');
        
        if (!fs.existsSync(scratchDir)) {
          fs.mkdirSync(scratchDir, { recursive: true });
        }
        
        let persistedLeads = [];
        if (fs.existsSync(fallbackPath)) {
          try {
            persistedLeads = JSON.parse(fs.readFileSync(fallbackPath, 'utf8'));
          } catch (e) {
            persistedLeads = [];
          }
        }
        
        // Ensure no duplicate IDs are pushed
        if (!persistedLeads.some(l => l.id === leadRecord.id)) {
          persistedLeads.push(leadRecord);
        }
        
        if (persistedLeads.length > 200) {
          persistedLeads.shift();
        }
        
        fs.writeFileSync(fallbackPath, JSON.stringify(persistedLeads, null, 2), 'utf8');
        console.log(`Successfully persisted unsaved lead to ${fallbackPath}`);
      } catch (writeErr) {
        console.error('Failed to write failed lead to persistent storage:', writeErr);
      }
    }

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

