import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/auth';
import pool from '@/lib/db';

export async function POST(request) {
  try {
    // 1. Authenticate Request
    const authHeader = request.headers.get('Authorization');
    let token = request.cookies.get('next_jwt_token')?.value;
    if (!token && authHeader?.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: Session token missing.' }, { status: 401 });
    }
    
    const payload = verifyJwt(token);
    if (!payload || payload.role !== 'Administrator') {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 403 });
    }

    // 2. Parse request body
    const body = await request.json();
    const { key, value } = body;
    
    if (!key || value === undefined) {
      return NextResponse.json({ error: 'Missing parameters key or value.' }, { status: 400 });
    }

    // 3. Upsert CMS key configuration in visitor_cms_config table
    const jsonString = JSON.stringify(value);
    await pool.query(`
      INSERT INTO visitor_cms_config (cms_key, cms_value)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE cms_value = VALUES(cms_value)
    `, [key, jsonString]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[CMS Admin API] POST Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
