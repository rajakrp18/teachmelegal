import { NextResponse } from 'next/server';
import { clearUserSessionCookie } from '../../../../lib/userAuth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  const response = NextResponse.json({ success: true, message: 'Signed out' });
  clearUserSessionCookie(response, request);
  return response;
}
