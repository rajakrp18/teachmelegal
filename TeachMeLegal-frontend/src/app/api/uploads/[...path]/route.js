import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getUploadPaths } from '../../../../lib/persistentJson';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const MIME_MAP = {
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    const segments = Array.isArray(resolvedParams?.path) ? resolvedParams.path : [];
    if (segments.length === 0) {
      return NextResponse.json({ error: 'File path missing' }, { status: 400 });
    }

    // Prevent directory traversal
    if (segments.some(seg => seg === '..' || seg.includes('\0') || path.isAbsolute(seg))) {
      return NextResponse.json({ error: 'Invalid path' }, { status: 400 });
    }

    const relPath = segments.join('/');
    const baseDirs = getUploadPaths('');

    for (const baseDir of baseDirs) {
      const candidate = path.resolve(baseDir, relPath);
      const resolvedBase = path.resolve(baseDir);
      if (!candidate.startsWith(resolvedBase + path.sep) && candidate !== resolvedBase) {
        continue;
      }

      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const buffer = fs.readFileSync(candidate);
        const ext = path.extname(candidate).toLowerCase();
        const contentType = MIME_MAP[ext] || 'application/octet-stream';
        const isSafeInline = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext);

        return new NextResponse(buffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'public, max-age=86400',
            'X-Content-Type-Options': 'nosniff',
            'Content-Disposition': isSafeInline ? 'inline' : 'attachment',
            ...(!isSafeInline ? { 'Content-Security-Policy': "default-src 'none'" } : {}),
          }
        });
      }
    }

    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
