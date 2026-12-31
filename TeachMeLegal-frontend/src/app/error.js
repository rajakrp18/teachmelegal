"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import { IconScales, IconArrowUpRight } from '../components/Icons';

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
      background: 'var(--bg-hero, #060b13)',
    }}>
      <div style={{
        maxWidth: '540px',
        width: '100%',
        textAlign: 'center',
        background: 'var(--bg-card, #0c1626)',
        border: '1px solid rgba(207, 168, 86, 0.35)',
        borderRadius: '24px',
        padding: '44px 32px',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          margin: '0 auto 18px',
          borderRadius: '16px',
          background: 'rgba(207, 168, 86, 0.12)',
          border: '1px solid rgba(207, 168, 86, 0.35)',
          color: '#cfa856',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <IconScales size={28} />
        </div>

        <h1 style={{ fontSize: '1.7rem', marginBottom: '12px', color: 'var(--text-heading, #f8fafc)' }}>
          Unexpected Chambers Interruption
        </h1>
        <p style={{ color: 'var(--text-muted, #94a3b8)', fontSize: '0.95rem', lineHeight: 1.65, marginBottom: '26px' }}>
          We ran into a temporary loading issue while preparing this legal resource. Try reloading the section or returning to the home page.
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
          <button type="button" onClick={handleRetry} className="btn btn-gold">
            <span>Try Again</span>
          </button>
          <Link href="/" className="btn btn-outline-dark" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span>Return Home</span>
            <IconArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}
