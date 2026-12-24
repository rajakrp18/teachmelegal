import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, getAdminCredFingerprint, verifyAdminSession } from './adminAuth';
import { safeAsciiEqual } from './sessionToken';
import { findUserByEmail } from './usersStore';

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    const session = await verifyAdminSession(token);
    if (!session) return null;

    if (session.authType === 'user') {
      const userRecord = findUserByEmail(session.email);
      if (!userRecord || userRecord.role !== 'ADMIN' || !userRecord.passwordHash) {
        return null;
      }
      const currentFp = await getAdminCredFingerprint(userRecord.email, userRecord.passwordHash);
      if (!safeAsciiEqual(session.fp, currentFp)) {
        return null;
      }
    }

    return session;
  } catch (err) {
    return null;
  }
}

export async function requireAdminSession() {
  return await getAdminSession();
}

export function unauthorizedAdminResponse() {
  return NextResponse.json(
    { success: false, error: 'Unauthorized. Please sign in to the Chambers Admin Portal.' },
    { status: 401 }
  );
}
