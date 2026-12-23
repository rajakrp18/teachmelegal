import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getUploadPaths } from '../../../../lib/persistentJson';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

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

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Sanitize filename
    const originalName = file.name || 'file';
    const ext = path.extname(originalName).toLowerCase() || '.bin';
    const baseName = path.basename(originalName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '-')
      .replace(/-+/g, '-') || 'upload';
    const uniqueFilename = `${baseName}-${Date.now()}${ext}`;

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
