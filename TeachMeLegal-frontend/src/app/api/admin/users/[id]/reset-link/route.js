import { NextResponse } from 'next/server';
import { requireAdminSession, unauthorizedAdminResponse } from '../../../../../../lib/adminRouteGuard';
import { getAllUsers } from '../../../../../../lib/usersStore';
import { createPasswordResetToken } from '../../../../../../lib/passwordResetStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request, { params }) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const users = await getAllUsers();
    const user = users.find((u) => u.id === id);
    if (!user) {
      return NextResponse.json({ success: false, error: 'Scholar account not found.' }, { status: 404 });
    }

    const { token, expiresAt } = await createPasswordResetToken(user.email);
    const origin = new URL(request.url).origin;
    const resetPath = `/forgot-password?token=${encodeURIComponent(token)}`;
    const resetUrl = `${origin}${resetPath}`;

    return NextResponse.json({
      success: true,
      resetUrl,
      resetPath,
      expiresAt,
      email: user.email,
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message || 'Failed to generate reset link.' }, { status: 500 });
  }
}
