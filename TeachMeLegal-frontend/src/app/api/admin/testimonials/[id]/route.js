import { NextResponse } from 'next/server';
import { deleteTestimonial, updateTestimonial } from '../../../../../lib/testimonialsStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../../lib/adminRouteGuard';

export async function PUT(request, { params }) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const updated = await updateTestimonial(id, body || {});
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Testimonial card not found or invalid fields.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, testimonial: updated });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const removed = await deleteTestimonial(id);
    if (!removed) {
      return NextResponse.json({ success: false, error: 'Testimonial card not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Testimonial card deleted.' });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
