import { NextResponse } from 'next/server';
import { getAllCourses } from '../../../lib/coursesStore';
import { getAdminSession } from '../../../lib/adminRouteGuard';
import { verifyAuthenticatedStudentRequest } from '../../../lib/userAuth';
import { sanitizePublicCatalogItems } from '../../../lib/catalogMerge';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const [admin, student] = await Promise.all([
      getAdminSession({ touch: false }).catch(() => null),
      verifyAuthenticatedStudentRequest(request, { touch: false }).catch(() => null),
    ]);

    const courses = sanitizePublicCatalogItems(getAllCourses(), 'course', {
      isAdmin: Boolean(admin),
      enrolledCourses: student?.user?.enrolledCourses || [],
    });

    return NextResponse.json(
      { success: true, courses },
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
