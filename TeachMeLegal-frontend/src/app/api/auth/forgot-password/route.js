import { NextResponse } from 'next/server';
import { findUserByEmail } from '../../../../lib/usersStore';
import { createPasswordResetToken } from '../../../../lib/passwordResetStore';
import { createEnquiry } from '../../../../lib/enquiriesStore';
import { checkRateLimit, getClientIp, recordRateLimitHit } from '../../../../lib/rateLimit';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateKey = `forgot-pw:${ip}`;
    const rateStatus = checkRateLimit(rateKey, 8, 15 * 60 * 1000);
    if (!rateStatus.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many password reset requests. Please wait ${rateStatus.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const email = String(body?.email || '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid account email address.' },
        { status: 400 }
      );
    }

    recordRateLimitHit(rateKey);

    const user = await findUserByEmail(email);
    const resendKey = (process.env.RESEND_API_KEY || '').trim();
    const resendFrom = (process.env.RESEND_FROM || 'TeachMeLegal Chambers <noreply@teachmelegal.com>').trim();
    const emailEnabled = Boolean(resendKey);

    if (user) {
      const { token } = await createPasswordResetToken(user.email);
      const origin = new URL(request.url).origin;
      const resetUrl = `${origin}/forgot-password?token=${encodeURIComponent(token)}`;

      if (emailEnabled) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFrom,
            to: [user.email],
            subject: 'Reset your TeachMeLegal password',
            html: `<p>Hello ${user.name || 'Scholar'},</p><p>Click the secure link below to set a new TeachMeLegal account password (valid for 15 minutes):</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you did not request this, you can safely ignore this message.</p>`,
          }),
        }).catch(() => {});
      } else {
        // Log an enquiry notification for Chambers Admin when automated email is disabled
        await createEnquiry({
          name: user.name || email,
          email: user.email,
          phone: user.phone || '',
          subject: 'Password Reset Assistance Request',
          message: `Scholar requested a password reset from ${ip}. Automated outbound email is not enabled; issue a 15-minute reset link from Admin -> Users & Scholars -> View Details.`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      delivery: emailEnabled ? 'email' : 'chamber_desk',
      message: emailEnabled
        ? 'If an account matches that email, a secure password reset link has been sent to your inbox.'
        : 'Your reset request has been registered. If automated email delivery is offline, contact TeachMeLegal Chambers to receive a one-time reset link or use Google Sign-In if your account is linked.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json(
      { success: false, error: 'Unable to process password reset right now.' },
      { status: 500 }
    );
  }
}
