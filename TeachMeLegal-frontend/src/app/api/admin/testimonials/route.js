import { NextResponse } from 'next/server';
import { createTestimonial, getAllTestimonials, MAX_TESTIMONIALS } from '../../../../lib/testimonialsStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const testimonials = await getAllTestimonials();
    return NextResponse.json({ success: true, testimonials, maxLimit: MAX_TESTIMONIALS });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await request.json().catch(() => null);
    const result = await createTestimonial(body || {});
    if (result.error) {
      return NextResponse.json(
        { success: false, error: result.error, limitReached: Boolean(result.limitReached) },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, testimonial: result.item, maxLimit: MAX_TESTIMONIALS },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
