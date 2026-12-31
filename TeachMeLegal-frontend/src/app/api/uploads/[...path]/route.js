import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getUploadPaths } from '../../../../lib/persistentJson';
import { getAdminSession } from '../../../../lib/adminRouteGuard';
import { verifyAuthenticatedStudentRequest } from '../../../../lib/userAuth';
import { getAllCourses } from '../../../../lib/coursesStore';
import { getAllBooks } from '../../../../lib/booksStore';
import { parseNumericPrice } from '../../../../lib/catalogMerge';
import {
  getSupabaseAdmin,
  hasSupabaseServerConfig,
  PRIVATE_DOCUMENTS_BUCKET,
  PUBLIC_MEDIA_BUCKET,
} from '../../../../lib/supabaseServer';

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

const DOCUMENT_EXTENSIONS = new Set(['.pdf', '.doc', '.docx']);

function isProtectedDocumentPath(relPath, ext) {
  const normalized = String(relPath || '').replace(/\\/g, '/').toLowerCase();
  if (normalized.startsWith('courses/documents/') || normalized.startsWith('books/documents/')) {
    return true;
  }
  return DOCUMENT_EXTENSIONS.has(ext);
}

async function findMatchingCatalogItems(publicUploadUrl) {
  const [courses, books] = await Promise.all([getAllCourses(), getAllBooks()]);
  const all = [
    ...courses.map((c) => ({ ...c, _unitPrice: parseNumericPrice(c.price, c.numericPrice) })),
    ...books.map((b) => ({ ...b, _unitPrice: parseNumericPrice(b.salePrice || b.originalPrice, b.numericPrice) })),
  ];
  return all.filter(
    (item) => item && (item.driveUrl === publicUploadUrl || item.pdfUrl === publicUploadUrl)
  );
}

function buildUploadResponse(buffer, ext, isDoc) {
  const contentType = MIME_MAP[ext] || 'application/octet-stream';
  const isSafeInline = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext);

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': isDoc ? 'private, no-store' : 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': isSafeInline ? 'inline' : 'attachment',
      ...(!isSafeInline ? { 'Content-Security-Policy': "default-src 'none'" } : {}),
    },
  });
}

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
    const ext = path.extname(relPath).toLowerCase();
    const publicUploadUrl = `/api/uploads/${relPath}`;

    const isDoc = isProtectedDocumentPath(relPath, ext);
    if (isDoc) {
      const admin = await getAdminSession({ touch: false }).catch(() => null);
      if (!admin) {
        const linkedCatalog = await findMatchingCatalogItems(publicUploadUrl);
        const isFreeCatalogDoc = linkedCatalog.some((item) => item.active !== false && item._unitPrice <= 0);

        if (!isFreeCatalogDoc) {
          const student = await verifyAuthenticatedStudentRequest(request, { touch: false }).catch(() => null);
          if (!student) {
            return NextResponse.json(
              {
                success: false,
                code: 'PURCHASE_REQUIRED',
                error: 'Sign in and purchase this course/study guide to unlock the full PDF.',
              },
              { status: 403 }
            );
          }

          const enrolled = Array.isArray(student.user?.enrolledCourses) ? student.user.enrolledCourses : [];
          const linkedIds = new Set(linkedCatalog.map((item) => String(item.id)));
          const linkedTitles = new Set(linkedCatalog.map((item) => String(item.title || '').toLowerCase().trim()));

          const hasAccess = enrolled.some(
            (e) =>
              e?.pdfUrl === publicUploadUrl ||
              e?.driveUrl === publicUploadUrl ||
              (e?.id && linkedIds.has(String(e.id))) ||
              (e?.title && linkedTitles.has(String(e.title).toLowerCase().trim()))
          );

          if (!hasAccess) {
            return NextResponse.json(
              {
                success: false,
                code: 'PURCHASE_REQUIRED',
                error: 'Full study PDF access is unlocked once this material is enrolled in your account.',
              },
              { status: 403 }
            );
          }
        }
      }
    }

    if (hasSupabaseServerConfig()) {
      const supabase = getSupabaseAdmin();
      const bucketCandidates = isDoc
        ? [PRIVATE_DOCUMENTS_BUCKET, PUBLIC_MEDIA_BUCKET]
        : [PUBLIC_MEDIA_BUCKET, PRIVATE_DOCUMENTS_BUCKET];

      for (const bucket of bucketCandidates) {
        const { data: blobData, error } = await supabase.storage.from(bucket).download(relPath);
        if (!error && blobData) {
          const arrayBuffer = await blobData.arrayBuffer();
          return buildUploadResponse(Buffer.from(arrayBuffer), ext, isDoc);
        }
      }
    }

    const baseDirs = getUploadPaths('');
    for (const baseDir of baseDirs) {
      const candidate = path.resolve(baseDir, relPath);
      const resolvedBase = path.resolve(baseDir);
      if (!candidate.startsWith(resolvedBase + path.sep) && candidate !== resolvedBase) {
        continue;
      }

      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const buffer = fs.readFileSync(candidate);
        return buildUploadResponse(buffer, ext, isDoc);
      }
    }

    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
