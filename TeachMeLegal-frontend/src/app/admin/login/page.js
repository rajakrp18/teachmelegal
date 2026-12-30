"use client";
import { Suspense, useState } from 'react';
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
  IconShieldCheck,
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

  const sessionNotice =
    reason === 'timeout'
      ? 'Your admin session expired after 30 minutes of inactivity. Please sign in again with your credentials.'
      : reason === 'signed_out'
        ? 'You have signed out cleanly. Your session lock has been released.'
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

  const inputWrapStyle = (fieldName) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    borderRadius: '12px',
    border: focusedField === fieldName
      ? '1px solid rgba(207, 168, 86, 0.7)'
      : '1px solid rgba(255, 255, 255, 0.12)',
    background: focusedField === fieldName ? 'rgba(9, 18, 32, 0.96)' : 'rgba(5, 11, 20, 0.88)',
    boxShadow: focusedField === fieldName ? '0 0 0 3px rgba(207, 168, 86, 0.12)' : 'none',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
  });

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 20px',
      background: 'linear-gradient(155deg, #040811 0%, #081221 55%, #050a14 100%)',
      color: '#f8fafc',
      fontFamily: "var(--font-body), 'Plus Jakarta Sans', sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle Architectural Corner Glows */}
      <div aria-hidden="true" style={{
        position: 'absolute',
        top: '-18%',
        left: '-10%',
        width: '480px',
        height: '480px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(207, 168, 86, 0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div aria-hidden="true" style={{
        position: 'absolute',
        bottom: '-22%',
        right: '-10%',
        width: '520px',
        height: '520px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(30, 58, 95, 0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%',
        maxWidth: '460px',
        position: 'relative',
        zIndex: 1,
        background: 'linear-gradient(180deg, rgba(12, 22, 38, 0.96) 0%, rgba(8, 15, 27, 0.98) 100%)',
        border: '1px solid rgba(207, 168, 86, 0.28)',
        borderRadius: '22px',
        overflow: 'hidden',
        boxShadow: '0 28px 70px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      }}>
        {/* Top Champagne Gold Accent Strip */}
        <div style={{
          height: '3px',
          width: '100%',
          background: 'linear-gradient(90deg, rgba(207, 168, 86, 0.2) 0%, #e5c158 50%, rgba(207, 168, 86, 0.2) 100%)',
        }} />

        <div style={{ padding: '36px 36px 32px' }}>
          {/* Clean Brand Lockup Header (generously spaced, zero edge collisions) */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '14px',
            marginBottom: '28px',
            paddingBottom: '22px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.07)',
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
                <span style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Teach<span style={{ color: '#cfa856' }}>Me</span>Legal
                </span>
                <span style={{ fontSize: '0.7rem', color: '#94a3b8', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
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
              color: '#e5c158',
              background: 'rgba(207, 168, 86, 0.1)',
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
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}>
            Admin Portal Sign In
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#94a3b8', margin: '0 0 24px', lineHeight: 1.55 }}>
            Authenticate to manage legal briefs, courses, study notes, scholar accounts, and readership analytics.
          </p>

          {sessionNotice && !error && (
            <div style={{
              background: 'rgba(207, 168, 86, 0.11)',
              border: '1px solid rgba(207, 168, 86, 0.34)',
              color: '#f3d98d',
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
              color: '#fca5a5',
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
                color: '#cbd5e1',
                marginBottom: '8px',
              }}>
                Administrator Email
              </label>
              <div style={inputWrapStyle('email')}>
                <span style={{
                  paddingLeft: '14px',
                  color: focusedField === 'email' ? '#cfa856' : '#64748b',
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
                    color: '#f8fafc',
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
                color: '#cbd5e1',
                marginBottom: '8px',
              }}>
                Password
              </label>
              <div style={inputWrapStyle('password')}>
                <span style={{
                  paddingLeft: '14px',
                  color: focusedField === 'password' ? '#cfa856' : '#64748b',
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
                    color: '#f8fafc',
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
                    color: '#94a3b8',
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
            marginTop: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '0.76rem',
            color: '#64748b',
          }}>
            <IconShieldCheck size={14} style={{ color: '#10b981' }} />
            <span>Single-session lock active · 30m idle timeout</span>
          </div>

          <div style={{
            marginTop: '20px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.84rem',
          }}>
            <Link href="/" style={{ color: '#cbd5e1', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 500 }}>
              ← Back to Website
            </Link>
            <Link href="/login" style={{ color: '#cfa856', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 700 }}>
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
