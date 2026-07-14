import { NextResponse } from 'next/server';
import { verifyJwt } from '@/lib/auth';
import { uploadToB2 } from '@/lib/b2';
import crypto from 'crypto';

const ALLOWED_MIME_TYPES = [
  'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'
];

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

    const tenantId = payload.tenant_id || 'default';
    const userId = payload.user_id;

    // 2. Parse form data
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    // 3. Validate image type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Only standard images (JPEG, PNG, WEBP, GIF, SVG) are allowed.' }, { status: 400 });
    }

    // 4. Validate file size (e.g. max 5MB for images)
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (fileBuffer.length > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image exceeds maximum limit of 5MB.' }, { status: 400 });
    }

    // 5. Upload to Backblaze B2 public folder
    const fileUuid = crypto.randomUUID();
    // Use an extension matching the mime type
    const ext = file.type.split('/')[1] === 'svg+xml' ? 'svg' : file.type.split('/')[1] || 'jpg';
    const fileKey = `cms-assets/${tenantId}/${fileUuid}.${ext}`;
    const b2Bucket = process.env.B2_BUCKET_NAME || 'vyomanta-pdf-bucket';

    console.warn(`[CMS Upload] Uploading image: ${fileKey}`);
    const b2Url = await uploadToB2(b2Bucket, fileKey, fileBuffer, file.type);

    return NextResponse.json({ 
      success: true, 
      url: b2Url 
    });
  } catch (error) {
    console.error("[CMS Upload API] Error:", error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
