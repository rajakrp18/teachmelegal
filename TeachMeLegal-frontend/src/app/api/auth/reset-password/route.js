import { NextResponse } from 'next/server';
import { consumePasswordResetToken } from '../../../../lib/passwordResetStore';
import { resetUserPasswordByEmail } from '../../../../lib/usersStore';
import { revokeAllSessionsForPrincipal } from '../../../../lib/sessionRegistry';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `reset-pw:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 10, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many reset attempts. Please wait ${rateStatus.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const token = String(body?.token || '').trim();
    const newPassword = String(body?.newPassword || '');

    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Reset token is missing or invalid.' },
        { status: 400 }
      );
    }
    if (newPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'New password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    recordRateLimitHit(rateKey);

    const consumed = await consumePasswordResetToken(token);
    if (!consumed.valid) {
      const msg =
        consumed.reason === 'expired'
          ? 'This password reset link has expired (15-minute validity). Please request a new one.'
          : consumed.reason === 'already_used'
            ? 'This password reset link has already been used.'
            : 'Invalid password reset token.';
      return NextResponse.json({ success: false, error: msg }, { status: 400 });
    }

    await resetUserPasswordByEmail(consumed.email, newPassword);
    await revokeAllSessionsForPrincipal('USER', consumed.email, 'password_reset');

    return NextResponse.json({
      success: true,
      message: 'Your password has been updated cleanly. Please sign in with your new credentials.',
    });
  } catch (error) {
    const status = Number(error?.statusCode) || 500;
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to reset password.' },
      { status }
    );
  }
}
