import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, verifyAdminSession } from './adminAuth';

export async function getAdminSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return await verifyAdminSession(token);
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
