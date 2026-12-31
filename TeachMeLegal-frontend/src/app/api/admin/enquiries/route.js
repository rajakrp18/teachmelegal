import { NextResponse } from 'next/server';
import { getAllEnquiries } from '../../../../lib/enquiriesStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const enquiries = await getAllEnquiries();
    const newCount = enquiries.filter((e) => e.status === 'NEW').length;
    return NextResponse.json({
      success: true,
      enquiries,
      newCount,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
