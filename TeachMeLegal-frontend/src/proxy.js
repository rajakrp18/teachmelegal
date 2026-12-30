import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  ADMIN_REFRESH_COOKIE_NAME,
  attachAdminAuthCookies,
  clearAdminAuthCookies,
  verifyAdminSession,
  verifyAndRefreshAdminSession,
} from './lib/adminAuth';

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const refreshToken = request.cookies.get(ADMIN_REFRESH_COOKIE_NAME)?.value;

  // 1. Allow Admin Auth API endpoints publicly (me/login/logout/refresh handle their own checks cleanly)
  if (pathname.startsWith('/api/admin/auth')) {
    return NextResponse.next();
  }

  // Verify Access Token without touching inactivity on auth/login; touch active page/API navigation
  let session = await verifyAdminSession(accessToken, {
    touch: pathname !== '/admin/login' && pathname !== '/admin/login/',
  });
  let rotatedTokens = null;

  if (!session && refreshToken && pathname !== '/admin/login' && pathname !== '/admin/login/') {
    const refreshed = await verifyAndRefreshAdminSession(refreshToken, {
      rotate: true,
      touch: true,
    });
    if (refreshed) {
      session = refreshed;
      rotatedTokens = { accessToken: refreshed.accessToken, refreshToken: refreshed.refreshToken };
    }
  } else if (!session && refreshToken) {
    // On /admin/login, check passively whether active session exists to redirect to /admin
    const passiveRefresh = await verifyAndRefreshAdminSession(refreshToken, {
      rotate: true,
      touch: false,
    });
    if (passiveRefresh) {
      session = passiveRefresh;
      rotatedTokens = { accessToken: passiveRefresh.accessToken, refreshToken: passiveRefresh.refreshToken };
    }
  }

  const hasAnyCookie = Boolean(accessToken || refreshToken);

  // 2. Protect Admin API endpoints
  if (pathname.startsWith('/api/admin')) {
    if (!session) {
      const res = NextResponse.json(
        { success: false, error: 'Session expired or unauthorized. Admin authentication required.' },
        { status: 401 }
      );
      if (hasAnyCookie) clearAdminAuthCookies(res, request);
      return res;
    }
    const res = NextResponse.next();
    if (rotatedTokens) await attachAdminAuthCookies(res, request, rotatedTokens);
    return res;
  }

  // 3. Handle /admin/login
  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    if (session) {
      const res = NextResponse.redirect(new URL('/admin', request.url));
      if (rotatedTokens) await attachAdminAuthCookies(res, request, rotatedTokens);
      return res;
    }
    const res = NextResponse.next();
    if (hasAnyCookie) clearAdminAuthCookies(res, request);
    return res;
  }

  // 4. Protect /admin and all nested admin pages
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!session) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      if (hasAnyCookie) loginUrl.searchParams.set('reason', 'timeout');
      const res = NextResponse.redirect(loginUrl);
      if (hasAnyCookie) clearAdminAuthCookies(res, request);
      return res;
    }
    const res = NextResponse.next();
    if (rotatedTokens) await attachAdminAuthCookies(res, request, rotatedTokens);
    return res;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
