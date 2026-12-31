import { NextResponse } from 'next/server';
import { getPublicTestimonials, MAX_TESTIMONIALS } from '../../../lib/testimonialsStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const testimonials = await getPublicTestimonials();
    return NextResponse.json(
      { success: true, testimonials, maxLimit: MAX_TESTIMONIALS },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    );
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
