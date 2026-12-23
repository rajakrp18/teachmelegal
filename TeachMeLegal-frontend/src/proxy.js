import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminSession } from './lib/adminAuth';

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
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Admin authentication required.' },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 3. Handle /admin/login
  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    if (session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  // 4. Protect /admin and all nested admin pages
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
