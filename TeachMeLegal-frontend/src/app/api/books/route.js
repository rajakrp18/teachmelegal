import { NextResponse } from 'next/server';
import { getAllBooks } from '../../../lib/booksStore';
import { getAdminSession } from '../../../lib/adminRouteGuard';
import { verifyAuthenticatedStudentRequest } from '../../../lib/userAuth';
import { sanitizePublicCatalogItems } from '../../../lib/catalogMerge';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const [admin, student, rawBooks] = await Promise.all([
      getAdminSession({ touch: false }).catch(() => null),
      verifyAuthenticatedStudentRequest(request, { touch: false }).catch(() => null),
      getAllBooks(),
    ]);

    const books = sanitizePublicCatalogItems(rawBooks, 'book', {
      isAdmin: Boolean(admin),
      enrolledCourses: student?.user?.enrolledCourses || [],
    });

    return NextResponse.json(
      { success: true, books },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
        }
      }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
