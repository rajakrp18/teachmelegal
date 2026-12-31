import { NextResponse } from 'next/server';
import { getAllCourses, createCourse } from '../../../../lib/coursesStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const courses = await getAllCourses();
    return NextResponse.json({ success: true, courses });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await request.json();
    if (!body.title) {
      return NextResponse.json({ success: false, error: 'Course title is required.' }, { status: 400 });
    }
    const newCourse = await createCourse(body);
    return NextResponse.json({ success: true, course: newCourse }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
