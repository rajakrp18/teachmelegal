"use client";
import { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { IconCheckCircle, IconEye, IconEyeOff, IconKey, IconLock, IconMail } from '../../components/Icons';
import ThemeToggle from '../../components/ThemeToggle';
import '../auth.css';

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';
  const isResetMode = Boolean(token);

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [doneMessage, setDoneMessage] = useState('');

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setDoneMessage('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Unable to submit reset request.');
        return;
      }
      setDoneMessage(data.message);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setDoneMessage('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Unable to reset password.');
        return;
      }
      setDoneMessage(data.message);
    } catch {
      setError('Network error while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-viewport">
      <div className="auth-topbar">
        <Link href="/" className="auth-back-link">
          ← Back to TeachMeLegal
        </Link>
        <div className="auth-topbar-right">
          <ThemeToggle />
        </div>
      </div>

      <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-content">
          <Link href="/" className="auth-logo">
            <Image
              src="/logo.png"
              alt="Teach Me Legal"
              width={48}
              height={48}
              style={{ width: '48px', height: '48px', objectFit: 'contain', borderRadius: '10px', flexShrink: 0 }}
              priority
            />
            <span>Teach Me <b>Legal</b></span>
          </Link>
          <h2 className="auth-left-title">Account Recovery &amp; Credential Protection</h2>
          <p className="auth-left-sub">
            Reset links remain single-use for 15 minutes and immediately invalidate older active sessions once changed.
          </p>
          <div className="auth-benefits">
            <div className="auth-benefit">
              <IconCheckCircle size={18} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> One-time SHA-256 hashed recovery tokens
            </div>
            <div className="auth-benefit">
              <IconCheckCircle size={18} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> Automatic eviction of prior browser locks
            </div>
            <div className="auth-benefit">
              <IconCheckCircle size={18} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> Instant Google Sign-In compatible recovery
            </div>
          </div>
        </div>
        <div className="auth-left-pattern" />
      </div>

      <div className="auth-right">
        <div className="auth-form-box">
          <h1 className="auth-title">{isResetMode ? 'Set New Password' : 'Reset Password'}</h1>
          <p className="auth-subtitle">
            {isResetMode
              ? 'Choose a strong password (minimum 6 characters) for your TeachMeLegal scholar account.'
              : 'Enter the email address associated with your scholar account.'}
          </p>

          {error && <div className="auth-error">{error}</div>}

          {doneMessage ? (
            <div style={{
              background: 'var(--ed-success-bg)',
              border: '1px solid var(--ed-success-border)',
              color: 'var(--ed-success-ink)',
              padding: '16px 18px',
              borderRadius: '10px',
              fontSize: '0.92rem',
              lineHeight: 1.55,
              marginBottom: '22px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, marginBottom: '6px' }}>
                <IconCheckCircle size={18} />
                <span>{isResetMode ? 'Password Updated' : 'Reset Request Processed'}</span>
              </div>
              <p style={{ margin: 0 }}>{doneMessage}</p>
            </div>
          ) : isResetMode ? (
            <form className="auth-form" onSubmit={handleResetSubmit}>
              <div className="auth-field">
                <label className="auth-label">New Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="auth-input auth-password-input"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowNew(!showNew)}
                    aria-label="Toggle password visibility"
                  >
                    {showNew ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Confirm Password</label>
                <div className="auth-password-wrapper">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="auth-input auth-password-input"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label="Toggle password confirmation visibility"
                  >
                    {showConfirm ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <span className="auth-spinner" /> : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    Update Password <IconLock size={15} />
                  </span>
                )}
              </button>
            </form>
          ) : (
            <form className="auth-form" onSubmit={handleRequestSubmit}>
              <div className="auth-field">
                <label className="auth-label">Account Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="auth-input"
                  required
                />
              </div>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <span className="auth-spinner" /> : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    Request Password Reset <IconMail size={15} />
                  </span>
                )}
              </button>
            </form>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '22px', fontSize: '0.88rem' }}>
            <Link href="/login" style={{ color: 'var(--ed-gold)', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <IconKey size={14} />
              <span>Back to Sign In</span>
            </Link>
            <Link href="/contact" style={{ color: 'var(--ed-ink-muted)', textDecoration: 'none' }}>
              Need help? Contact Chambers
            </Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--ed-bg-page)' }} />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}
