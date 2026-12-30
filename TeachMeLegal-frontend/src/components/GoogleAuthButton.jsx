"use client";
import { useState } from 'react';
import { IconGoogle } from './Icons';

const AUTH_ERROR_MESSAGES = {
  google_not_configured:
    'Google Sign-In is not configured yet on the server. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in Render Environment settings.',
  google_cancelled: 'Google Sign-In was cancelled before completion.',
  google_state_invalid: 'Google Sign-In session expired or could not be verified. Please try again.',
  google_unverified: 'Your Google account email is not verified. Please use a verified Google account.',
  google_failed: 'Unable to complete Google Sign-In right now. Please try again or use email & password.',
  session_active_elsewhere:
    'This account is already signed in on another browser or device. Please sign out there first, or try again after 30 minutes of inactivity.',
  session_timeout:
    'Your session expired after 30 minutes of inactivity. Please sign in with your credentials again.',
};

export function getAuthErrorMessage(code) {
  if (!code) return '';
  return AUTH_ERROR_MESSAGES[code] || 'Authentication failed. Please try again.';
}

export default function GoogleAuthButton({ from = '/login', next = '/account', label = 'Continue with Google' }) {
  const [redirecting, setRedirecting] = useState(false);

  const handleGoogleSignIn = () => {
    setRedirecting(true);
    const params = new URLSearchParams({ from, next });
    window.location.href = `/api/auth/google?${params.toString()}`;
  };

  return (
    <button
      type="button"
      className="auth-social-btn google"
      onClick={handleGoogleSignIn}
      disabled={redirecting}
    >
      <IconGoogle size={18} />
      <span>{redirecting ? 'Connecting to Google...' : label}</span>
    </button>
  );
}
