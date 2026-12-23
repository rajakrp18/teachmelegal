import { NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  getAdminCredentials,
  getAdminCookieOptions,
  signAdminSession
} from '../../../../../lib/adminAuth';
import { findUserByEmail, verifyPassword } from '../../../../../lib/usersStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const body = await request.json();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const envAdmin = getAdminCredentials();
    let authenticatedAdmin = null;

    if (email === envAdmin.email && password === envAdmin.password) {
      authenticatedAdmin = { email: envAdmin.email, name: envAdmin.name, role: 'ADMIN' };
    } else {
      const userRecord = findUserByEmail(email);
      if (
        userRecord &&
        userRecord.role === 'ADMIN' &&
        verifyPassword(password, userRecord.passwordHash)
      ) {
        authenticatedAdmin = {
          email: userRecord.email,
          name: userRecord.name || envAdmin.name,
          role: 'ADMIN'
        };
      }
    }

    if (!authenticatedAdmin) {
      return NextResponse.json(
        { success: false, error: 'Invalid administrator email or password.' },
        { status: 401 }
      );
    }

    const token = await signAdminSession(authenticatedAdmin);
    const response = NextResponse.json({
      success: true,
      admin: { email: authenticatedAdmin.email, name: authenticatedAdmin.name, role: 'ADMIN' }
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions(request));
    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed.' },
      { status: 500 }
    );
  }
}
