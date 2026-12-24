import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminSession } from './lib/adminAuth';
import { buildSessionCookieOptions } from './lib/sessionToken';

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const session = await verifyAdminSession(token);

  // 1. Allow Admin Auth API endpoints publicly
  if (pathname.startsWith('/api/admin/auth')) {
    return NextResponse.next();
  }

  // 2. Protect Admin API endpoints
  if (pathname.startsWith('/api/admin')) {
    if (!session) {
      const res = NextResponse.json(
        { success: false, error: 'Unauthorized. Admin authentication required.' },
        { status: 401 }
      );
      if (token) res.cookies.set(ADMIN_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
      return res;
    }
    return NextResponse.next();
  }

  // 3. Handle /admin/login
  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    if (session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    const res = NextResponse.next();
    if (token) res.cookies.set(ADMIN_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
    return res;
  }

  // 4. Protect /admin and all nested admin pages
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      const res = NextResponse.redirect(loginUrl);
      if (token) res.cookies.set(ADMIN_COOKIE_NAME, '', buildSessionCookieOptions(request, 0));
      return res;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
