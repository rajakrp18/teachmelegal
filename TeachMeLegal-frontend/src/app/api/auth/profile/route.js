import { NextResponse } from 'next/server';
import { verifyAuthenticatedStudentRequest } from '../../../../lib/userAuth';
import { updateUserProfile } from '../../../../lib/usersStore';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const auth = await verifyAuthenticatedStudentRequest(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in to update your profile.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { email: _ignoredEmail, ...updates } = body || {};

    // Always scope updates to the authenticated session user's email
    const updatedUser = updateUserProfile(auth.user.email, updates);

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ success: false, error: error.message || 'Failed to update profile.' }, { status: 400 });
  }
}
