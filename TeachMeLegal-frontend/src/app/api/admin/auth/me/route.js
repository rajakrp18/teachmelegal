import { NextResponse } from 'next/server';
import { getAdminSession } from '../../../../../lib/adminRouteGuard';
import { ADMIN_COOKIE_NAME } from '../../../../../lib/adminAuth';
import { buildSessionCookieOptions } from '../../../../../lib/sessionToken';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const session = await getAdminSession();
  if (!session) {
    const res = NextResponse.json({ authenticated: false, admin: null });
    if (request.cookies.get(ADMIN_COOKIE_NAME)?.value) {
      res.cookies.set(ADMIN_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
    }
    return res;
  }
  return NextResponse.json({
    authenticated: true,
    admin: { email: session.email, name: session.name, role: session.role }
  });
}
