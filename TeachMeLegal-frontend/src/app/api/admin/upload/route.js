import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getUploadPaths } from '../../../../lib/persistentJson';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';
import {
  getSupabaseAdmin,
  hasSupabaseServerConfig,
  PRIVATE_DOCUMENTS_BUCKET,
  PUBLIC_MEDIA_BUCKET,
} from '../../../../lib/supabaseServer';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.gif',
  '.doc',
  '.docx',
]);

export async function POST(request) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const rawFolder = String(formData.get('folder') || 'uploads').replace(/\\/g, '/');
    const folder = rawFolder
      .split('/')
      .filter(seg => seg && seg !== '.' && seg !== '..')
      .join('/') || 'uploads';

    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, error: 'No valid file provided' }, { status: 400 });
    }

    if (typeof file.size === 'number' && file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { success: false, error: 'Uploaded file exceeds the 50 MB size limit.' },
        { status: 413 }
      );
    }

    // Sanitize filename and enforce safe extension allowlist
    const originalName = file.name || 'file';
    const ext = path.extname(originalName).toLowerCase();
    if (!ext || !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Unsupported file type. Allowed formats: PDF, DOC/DOCX, PNG, JPG, JPEG, WEBP, GIF.',
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const baseName = path.basename(originalName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-') || 'upload';
    const uniqueFilename = `${baseName}-${Date.now()}${ext}`;
    const objectKey = `${folder}/${uniqueFilename}`;
    const isDocument =
      folder.toLowerCase().includes('documents') ||
      ext === '.pdf' ||
      ext === '.doc' ||
      ext === '.docx';
    const targetBucket = isDocument ? PRIVATE_DOCUMENTS_BUCKET : PUBLIC_MEDIA_BUCKET;

    if (hasSupabaseServerConfig()) {
      const supabase = getSupabaseAdmin();
      const { error: uploadError } = await supabase.storage
        .from(targetBucket)
        .upload(objectKey, buffer, {
          contentType: file.type || (ext === '.pdf' ? 'application/pdf' : 'application/octet-stream'),
          upsert: true,
        });

      if (uploadError) {
        console.error('Supabase Storage upload error:', uploadError);
        return NextResponse.json(
          { success: false, error: `Storage upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }

      const publicUrl = `/api/uploads/${objectKey}`;
      return NextResponse.json({
        success: true,
        url: publicUrl,
        storage: 'supabase',
        bucket: targetBucket,
        fileName: uniqueFilename,
        originalName,
        size: file.size,
        mimeType: file.type,
      });
    }

    const targetDirs = getUploadPaths(folder);
    let wroteAny = false;

    for (const targetDir of targetDirs) {
      try {
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        const filePath = path.join(targetDir, uniqueFilename);
        fs.writeFileSync(filePath, buffer);
        wroteAny = true;
      } catch (err) {
        // Continue trying remaining writable targets
      }
    }

    if (!wroteAny) {
      return NextResponse.json(
        { success: false, error: 'No writable storage directory available for upload.' },
        { status: 500 }
      );
    }

    // Serve through dynamic /api/uploads route so Next.js standalone Docker & mounted disks always serve new files
    const publicUrl = `/api/uploads/${folder}/${uniqueFilename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFilename,
      originalName,
      size: file.size,
      mimeType: file.type
    });
  } catch (error) {
    console.error('Upload handler error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
