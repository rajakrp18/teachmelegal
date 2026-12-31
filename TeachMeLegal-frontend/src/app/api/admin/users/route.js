import { NextResponse } from 'next/server';
import { getAllUsers } from '../../../../lib/usersStore';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../lib/adminRouteGuard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const users = await getAllUsers();
    return NextResponse.json({
      success: true,
      total: users.length,
      users
    });
  } catch (error) {
    console.error('Error fetching users for admin:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch enrolled scholars' },
      { status: 500 }
    );
  }
}
