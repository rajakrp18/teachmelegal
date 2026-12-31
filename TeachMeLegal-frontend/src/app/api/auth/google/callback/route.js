import { NextResponse } from 'next/server';
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  attachUserAuthCookies,
  constantTimeEqualStrings,
  extractUserSidFromRequest,
  getGoogleOAuthConfig,
  getUserCredVersion,
} from '../../../../../lib/userAuth';
import {
  buildSessionCookieOptions,
  sanitizeRedirectPath,
  verifyHmacPayload,
} from '../../../../../lib/sessionToken';
import { findUserByEmail, upsertGoogleUser } from '../../../../../lib/usersStore';
import { getClientIp } from '../../../../../lib/rateLimit';
import { issueTrackedSession } from '../../../../../lib/sessionRegistry';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function redirectWithAuthError(origin, request, fromPath, code) {
  const safeFrom = fromPath === '/signup' ? '/signup' : '/login';
  const response = NextResponse.redirect(`${origin}${safeFrom}?authError=${encodeURIComponent(code)}`);
  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, '', buildSessionCookieOptions(request, 0));
  return response;
}

export async function GET(request) {
  const { configured, clientId, clientSecret, origin, redirectUri } = getGoogleOAuthConfig(request);
  const stateCookie = request.cookies.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  const verifiedState = await verifyHmacPayload(stateCookie);
  const fromPath = verifiedState?.from === '/signup' ? '/signup' : '/login';

  if (!configured) {
    return redirectWithAuthError(origin, request, fromPath, 'google_not_configured');
  }

  const searchParams = request.nextUrl.searchParams;
  const oauthError = searchParams.get('error');
  if (oauthError) {
    const code = oauthError === 'access_denied' ? 'google_cancelled' : 'google_failed';
    return redirectWithAuthError(origin, request, fromPath, code);
  }

  const code = searchParams.get('code');
  const stateParam = searchParams.get('state');

  if (
    !code ||
    !stateParam ||
    !verifiedState ||
    !verifiedState.nonce ||
    !constantTimeEqualStrings(verifiedState.nonce, stateParam)
  ) {
    return redirectWithAuthError(origin, request, fromPath, 'google_state_invalid');
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString(),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      console.error('Google token exchange failed:', tokenData);
      return redirectWithAuthError(origin, request, fromPath, 'google_failed');
    }

    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const profile = await userInfoRes.json();
    if (!userInfoRes.ok || !profile?.email || profile.email_verified === false) {
      console.error('Google userinfo check failed:', profile);
      return redirectWithAuthError(origin, request, fromPath, 'google_unverified');
    }

    const { user } = await upsertGoogleUser({
      name: profile.name || profile.email.split('@')[0],
      email: profile.email,
      picture: profile.picture || '',
      googleId: profile.sub || '',
    });

    const liveUser = (await findUserByEmail(user.email)) || user;
    const credVersion = await getUserCredVersion(liveUser);
    const existingSid = await extractUserSidFromRequest(request);
    const trackedResult = await issueTrackedSession({
      scope: 'USER',
      email: liveUser.email,
      name: liveUser.name,
      credVersion,
      userAgent: request.headers.get('user-agent') || '',
      ip: getClientIp(request),
      existingSid,
    });

    if (trackedResult.blocked) {
      return redirectWithAuthError(origin, request, fromPath, 'session_active_elsewhere');
    }

    const nextPath = sanitizeRedirectPath(verifiedState.next, '/account');
    const response = NextResponse.redirect(`${origin}${nextPath}`);
    response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, '', buildSessionCookieOptions(request, 0));
    await attachUserAuthCookies(
      response,
      request,
      liveUser,
      trackedResult.session.sid,
      trackedResult.rawRefreshSecret
    );
    return response;
  } catch (err) {
    console.error('Google OAuth callback exception:', err);
    return redirectWithAuthError(origin, request, fromPath, 'google_failed');
  }
}
