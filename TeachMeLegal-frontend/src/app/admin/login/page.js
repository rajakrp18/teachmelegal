"use client";
import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  IconLock,
  IconEye,
  IconEyeOff,
  IconScales,
  IconMail,
  IconArrowUpRight,
  IconSun,
  IconMoon,
} from '@/components/Icons';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';
  const reason = searchParams.get('reason') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('adminTheme');
      if (savedTheme === 'light') {
        setIsDark(false);
      } else if (savedTheme === 'dark') {
        setIsDark(true);
      }
    } catch {}
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('adminTheme', next ? 'dark' : 'light');
      } catch {}
      return next;
    });
  };

  const sessionNotice =
    reason === 'timeout'
      ? 'Your admin session expired due to inactivity. Please sign in again.'
      : reason === 'signed_out'
        ? 'You have signed out cleanly.'
        : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid administrator credentials.');
        return;
      }

      const safeNext = nextPath.startsWith('/admin') && nextPath !== '/admin/login' ? nextPath : '/admin';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Unable to reach authentication service.');
    } finally {
      setLoading(false);
    }
  };

  const palette = isDark
    ? {
        pageBg: 'linear-gradient(155deg, #040811 0%, #081221 55%, #050a14 100%)',
        cardBg: 'linear-gradient(180deg, rgba(12, 22, 38, 0.96) 0%, rgba(8, 15, 27, 0.98) 100%)',
        cardBorder: 'rgba(207, 168, 86, 0.28)',
        cardShadow: '0 28px 70px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        title: '#ffffff',
        sub: '#94a3b8',
        label: '#cbd5e1',
        divider: 'rgba(255, 255, 255, 0.08)',
        inputBg: 'rgba(5, 11, 20, 0.88)',
        inputFocusBg: 'rgba(9, 18, 32, 0.96)',
        inputBorder: 'rgba(255, 255, 255, 0.12)',
        inputText: '#f8fafc',
        iconMuted: '#64748b',
        badgeText: '#e5c158',
        badgeBg: 'rgba(207, 168, 86, 0.1)',
        backLink: '#cbd5e1',
        toggleBg: 'rgba(255, 255, 255, 0.06)',
        toggleBorder: 'rgba(255, 255, 255, 0.14)',
        toggleText: '#e2e8f0',
      }
    : {
        pageBg: 'linear-gradient(155deg, #f8f6f0 0%, #fdfcf9 55%, #f2efe6 100%)',
        cardBg: '#ffffff',
        cardBorder: 'rgba(197, 155, 39, 0.34)',
        cardShadow: '0 24px 60px rgba(15, 23, 42, 0.09), 0 4px 14px rgba(15, 23, 42, 0.04)',
        title: '#0f172a',
        sub: '#64748b',
        label: '#334155',
        divider: 'rgba(15, 23, 42, 0.08)',
        inputBg: '#f8fafc',
        inputFocusBg: '#ffffff',
        inputBorder: '#cbd5e1',
        inputText: '#0f172a',
        iconMuted: '#64748b',
        badgeText: '#9a7118',
        badgeBg: 'rgba(207, 168, 86, 0.14)',
        backLink: '#475569',
        toggleBg: '#ffffff',
        toggleBorder: 'rgba(15, 23, 42, 0.12)',
        toggleText: '#0f172a',
      };

  const inputWrapStyle = (fieldName) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '12px',
    border: focusedField === fieldName
      ? '1px solid rgba(207, 168, 86, 0.85)'
      : `1px solid ${palette.inputBorder}`,
    background: focusedField === fieldName ? palette.inputFocusBg : palette.inputBg,
    boxShadow: focusedField === fieldName ? '0 0 0 3px rgba(207, 168, 86, 0.14)' : 'none',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '28px 20px',
      background: palette.pageBg,
      color: palette.title,
      fontFamily: "var(--font-body), 'Plus Jakarta Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden',
      transition: 'background 0.25s ease',
    }}>
      {/* Theme Switcher Pill */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch Admin Login to Light Mode' : 'Switch Admin Login to Dark Mode'}
        style={{
          position: 'fixed',
          top: '20px',
          right: '24px',
          zIndex: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 14px',
          borderRadius: '999px',
          border: `1px solid ${palette.toggleBorder}`,
          background: palette.toggleBg,
          color: palette.toggleText,
          fontSize: '0.82rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.08)',
        }}
      >
        {isDark ? <IconSun size={16} style={{ color: '#e5c158' }} /> : <IconMoon size={16} style={{ color: '#b38728' }} />}
        <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
      </button>

      {/* Subtle Architectural Corner Glows */}
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: '-18%',
        left: '-10%',
        width: '460px',
        height: '460px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(207, 168, 86, 0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%',
        maxWidth: '460px',
        position: 'relative',
        zIndex: 1,
        background: palette.cardBg,
        border: `1px solid ${palette.cardBorder}`,
        borderRadius: '22px',
        overflow: 'hidden',
        boxShadow: palette.cardShadow,
      }}>
        {/* Top Champagne Gold Accent Strip */}
        <div style={{
          height: '3px',
          width: '100%',
          background: 'linear-gradient(90deg, rgba(207, 168, 86, 0.2) 0%, #e5c158 50%, rgba(207, 168, 86, 0.2) 100%)',
        }} />

        <div style={{ padding: '36px 36px 32px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginBottom: '26px',
            paddingBottom: '20px',
            borderBottom: `1px solid ${palette.divider}`,
          }}>
            <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(207, 168, 86, 0.16) 0%, rgba(207, 168, 86, 0.04) 100%)',
                border: '1px solid rgba(207, 168, 86, 0.34)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Image src="/logo.png" alt="TeachMeLegal Logo" width={30} height={30} style={{ objectFit: 'contain' }} priority />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '1.12rem', fontWeight: 800, color: palette.title, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Teach<span style={{ color: '#cfa856' }}>Me</span>Legal
                </span>
                <span style={{ fontSize: '0.7rem', color: palette.sub, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                  Chambers Portal
                </span>
              </div>
            </Link>

            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.09em',
              textTransform: 'uppercase',
              color: palette.badgeText,
              background: palette.badgeBg,
              border: '1px solid rgba(207, 168, 86, 0.28)',
              padding: '6px 11px',
              borderRadius: '999px',
              whiteSpace: 'nowrap',
            }}>
              <IconScales size={12} /> Admin
            </span>
          </div>

          <h1 style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            margin: '0 0 8px',
            color: palette.title,
            letterSpacing: '-0.02em',
          }}>
            Admin Portal Sign In
          </h1>
          <p style={{ fontSize: '0.88rem', color: palette.sub, margin: '0 0 24px', lineHeight: 1.55 }}>
            Authenticate to manage legal briefs, courses, study notes, scholar accounts, and readership analytics.
          </p>

          {sessionNotice && !error && (
            <div style={{
              background: 'rgba(207, 168, 86, 0.12)',
              border: '1px solid rgba(207, 168, 86, 0.34)',
              color: isDark ? '#f3d98d' : '#9a7118',
              padding: '11px 14px',
              borderRadius: '11px',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginBottom: '18px',
              lineHeight: 1.45,
            }}>
              {sessionNotice}
            </div>
          )}

          {error && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: isDark ? '#fca5a5' : '#b91c1c',
              padding: '11px 14px',
              borderRadius: '11px',
              fontSize: '0.84rem',
              fontWeight: 600,
              marginBottom: '18px',
              lineHeight: 1.45,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.74rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: palette.label,
                marginBottom: '8px',
              }}>
                Administrator Email
              </label>
              <div style={inputWrapStyle('email')}>
                <span style={{
                  paddingLeft: '14px',
                  color: focusedField === 'email' ? '#cfa856' : palette.iconMuted,
                  display: 'inline-flex',
                  transition: 'color 0.2s ease',
                }}>
                  <IconMail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField('')}
                  placeholder="Enter administrator email"
                  required
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '13px 14px 13px 10px',
                    border: 'none',
                    background: 'transparent',
                    color: palette.inputText,
                    fontSize: '0.94rem',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.74rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                color: palette.label,
                marginBottom: '8px',
              }}>
                Password
              </label>
              <div style={inputWrapStyle('password')}>
                <span style={{
                  paddingLeft: '14px',
                  color: focusedField === 'password' ? '#cfa856' : palette.iconMuted,
                  display: 'inline-flex',
                  transition: 'color 0.2s ease',
                }}>
                  <IconLock size={16} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField('')}
                  placeholder="Enter admin password"
                  required
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    padding: '13px 44px 13px 10px',
                    border: 'none',
                    background: 'transparent',
                    color: palette.inputText,
                    fontSize: '0.94rem',
                    outline: 'none',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: palette.iconMuted,
                    cursor: 'pointer',
                    display: 'flex',
                    padding: '6px',
                  }}
                >
                  {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: '4px',
                width: '100%',
                padding: '14px 18px',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #d4af37 0%, #f1d382 50%, #cfa856 100%)',
                color: '#08111d',
                fontSize: '0.94rem',
                fontWeight: 800,
                letterSpacing: '0.01em',
                cursor: loading ? 'wait' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 10px 26px rgba(207, 168, 86, 0.28)',
              }}
            >
              <IconLock size={16} />
              <span>{loading ? 'Verifying Credentials...' : 'Sign In to Chambers Admin'}</span>
            </button>
          </form>

          <div style={{
            marginTop: '24px',
            paddingTop: '18px',
            borderTop: `1px solid ${palette.divider}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.84rem',
          }}>
            <Link href="/" style={{ color: palette.backLink, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 500 }}>
              ← Back to Website
            </Link>
            <Link href="/login" style={{ color: isDark ? '#cfa856' : '#b38728', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
              Scholar Login <IconArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#040811' }} />}>
      <AdminLoginForm />
    </Suspense>
  );
}
