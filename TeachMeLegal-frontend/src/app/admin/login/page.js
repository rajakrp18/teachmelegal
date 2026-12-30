"use client";
import { Suspense, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconLock, IconEye, IconEyeOff, IconScales, IconArrowUpRight } from '@/components/Icons';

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

  const sessionNotice =
    reason === 'timeout'
      ? 'Your admin session expired after 30 minutes of inactivity. Please sign in again with your credentials.'
      : reason === 'signed_out'
        ? 'You have signed out. Your single-session lock has been released.'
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
    } catch (err) {
      setError('Unable to reach authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      background: 'radial-gradient(circle at 50% 0%, rgba(207, 168, 86, 0.14) 0%, #060b13 65%)',
      color: '#f8fafc',
      fontFamily: "var(--font-body), 'Plus Jakarta Sans', sans-serif"
    }}>
      <div style={{
        width: '100%',
        maxWidth: '440px',
        background: '#0b1422',
        border: '1px solid rgba(207, 168, 86, 0.28)',
        borderRadius: '20px',
        padding: '38px 34px',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '26px' }}>
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
            <Image src="/logo.png" alt="TeachMeLegal Logo" width={40} height={40} style={{ borderRadius: '8px' }} />
            <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff' }}>
              Teach<span style={{ color: '#cfa856' }}>Me</span>Legal
            </span>
          </Link>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#cfa856',
            background: 'rgba(207, 168, 86, 0.12)',
            border: '1px solid rgba(207, 168, 86, 0.3)',
            padding: '5px 10px',
            borderRadius: '999px'
          }}>
            <IconScales size={13} /> Chambers Access
          </span>
        </div>

        <h1 style={{ fontSize: '1.65rem', fontWeight: 800, margin: '0 0 8px', color: '#ffffff' }}>
          Admin Portal Sign In
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8', margin: '0 0 24px', lineHeight: 1.5 }}>
          Sign in to manage legal articles, courses, books, scholar records, and site analytics.
        </p>

        {sessionNotice && !error && (
          <div style={{
            background: 'rgba(207, 168, 86, 0.14)',
            border: '1px solid rgba(207, 168, 86, 0.38)',
            color: '#f7e199',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '18px'
          }}>
            {sessionNotice}
          </div>
        )}

        {error && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.12)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            color: '#fca5a5',
            padding: '10px 14px',
            borderRadius: '10px',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '18px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#cbd5e1', marginBottom: '7px' }}>
              Administrator Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@teachmelegal.com"
              required
              autoComplete="email"
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                background: '#060c16',
                color: '#f8fafc',
                fontSize: '0.94rem',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#cbd5e1', marginBottom: '7px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  padding: '12px 44px 12px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  background: '#060c16',
                  color: '#f8fafc',
                  fontSize: '0.94rem',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  display: 'flex',
                  padding: '4px'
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
              marginTop: '6px',
              width: '100%',
              padding: '13px 18px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #cfa856 0%, #e5c158 100%)',
              color: '#08111d',
              fontSize: '0.95rem',
              fontWeight: 800,
              cursor: loading ? 'wait' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 8px 24px rgba(207, 168, 86, 0.25)'
            }}
          >
            <IconLock size={16} />
            <span>{loading ? 'Verifying Credentials...' : 'Enter Chambers Admin'}</span>
          </button>
        </form>

        <div style={{
          marginTop: '24px',
          paddingTop: '18px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.84rem'
        }}>
          <Link href="/" style={{ color: '#cbd5e1', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            ← Back to Main Website
          </Link>
          <Link href="/login" style={{ color: '#cfa856', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
            Scholar Login <IconArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#060b13' }} />}>
      <AdminLoginForm />
    </Suspense>
  );
}
