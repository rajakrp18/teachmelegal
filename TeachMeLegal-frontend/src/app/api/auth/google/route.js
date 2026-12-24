import crypto from 'crypto';
import { NextResponse } from 'next/server';
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  OAUTH_STATE_DURATION_SEC,
  getGoogleOAuthConfig,
} from '../../../../lib/userAuth';
import {
  buildSessionCookieOptions,
  sanitizeRedirectPath,
  signHmacPayload,
} from '../../../../lib/sessionToken';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  const { configured, clientId, origin, redirectUri } = getGoogleOAuthConfig(request);
  const nextPath = sanitizeRedirectPath(request.nextUrl.searchParams.get('next'), '/account');
  const rawFrom = request.nextUrl.searchParams.get('from');
  const fromPath = rawFrom === '/signup' ? '/signup' : '/login';

  if (!configured) {
    return NextResponse.redirect(`${origin}${fromPath}?authError=google_not_configured`);
  }

  const nonce = crypto.randomBytes(24).toString('hex');
  const signedState = await signHmacPayload(
    { nonce, next: nextPath, from: fromPath },
    OAUTH_STATE_DURATION_SEC * 1000
  );

  const authParams = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: nonce,
    prompt: 'select_account',
  });

  const googleUrl = `https://accounts.google.com/o/oauth2/v2/auth?${authParams.toString()}`;
  const response = NextResponse.redirect(googleUrl);

  response.cookies.set(
    GOOGLE_OAUTH_STATE_COOKIE,
    signedState,
    buildSessionCookieOptions(request, OAUTH_STATE_DURATION_SEC)
  );

  return response;
}
