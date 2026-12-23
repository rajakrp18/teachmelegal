import { NextResponse } from 'next/server';
import { getAdminSession } from '../../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, admin: null });
  }
  return NextResponse.json({
    authenticated: true,
    admin: { email: session.email, name: session.name, role: session.role }
  });
}
