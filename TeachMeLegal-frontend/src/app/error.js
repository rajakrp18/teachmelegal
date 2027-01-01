"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import { IconScales } from '../components/Icons';

export default function GlobalSegmentError({ error, retry, reset }) {
  useEffect(() => {
    console.error('TeachMeLegal runtime segment error:', error);
  }, [error]);

  const handleRetry = () => {
    if (typeof retry === 'function') {
      retry();
    } else if (typeof reset === 'function') {
      reset();
    } else {
      window.location.reload();
    }
  };

  return (
    <main style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 24px',
      background: 'var(--ed-bg-page)',
      color: 'var(--ed-ink)',
    }}>
      <div style={{
        maxWidth: '520px',
        width: '100%',
        textAlign: 'center',
        background: 'var(--ed-bg-surface)',
        border: '1px solid var(--ed-border)',
        borderRadius: '12px',
        padding: '40px 30px',
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          margin: '0 auto 16px',
          borderRadius: '10px',
          background: 'var(--ed-gold-soft)',
          border: '1px solid var(--ed-gold-border)',
          color: 'var(--ed-gold)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <IconScales size={24} />
        </div>

        <h1 style={{ fontSize: '1.6rem', marginBottom: '10px', color: 'var(--ed-ink)', lineHeight: 1.2 }}>
          Unexpected Chambers Interruption
        </h1>
        <p style={{ color: 'var(--ed-ink-muted)', fontSize: '0.94rem', lineHeight: 1.65, marginBottom: '24px' }}>
          We ran into a temporary loading issue while preparing this legal resource. Try reloading or returning to the home page.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={handleRetry}
            style={{
              padding: '11px 22px',
              borderRadius: '8px',
              background: 'var(--ed-btn-bg)',
              color: 'var(--ed-btn-ink)',
              border: '1px solid var(--ed-btn-bg)',
              fontWeight: 700,
              fontSize: '0.88rem',
              cursor: 'pointer',
            }}
          >
            Try Again
          </button>
          <Link
            href="/"
            style={{
              padding: '11px 20px',
              borderRadius: '8px',
              background: 'var(--ed-bg-page)',
              border: '1px solid var(--ed-border-input)',
              color: 'var(--ed-ink)',
              fontWeight: 600,
              fontSize: '0.88rem',
              textDecoration: 'none',
            }}
          >
            Return Home →
          </Link>
        </div>
      </div>
    </main>
  );
}
