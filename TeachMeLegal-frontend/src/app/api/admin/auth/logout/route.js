import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, shouldUseSecureCookie } from '../../../../../lib/adminAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  const response = NextResponse.json({ success: true });
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    secure: shouldUseSecureCookie(request),
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
  return response;
}
