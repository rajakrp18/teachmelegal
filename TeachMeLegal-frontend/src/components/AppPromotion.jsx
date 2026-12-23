"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import './AppPromotion.css';

const AppPromotion = () => {
  const [appNotice, setAppNotice] = useState('');

  const handleStoreClick = (storeName) => {
    setAppNotice(`${storeName} mobile app launches soon — open the full PDF Library & Notes right in your browser now.`);
  };

  return (
    <section className="app-promotion" id="app">
      <div className="container app-container">
        <div className="app-content">
          <span className="editorial-eyebrow">Study Anywhere</span>
          <h2 className="section-title">
            Learn On <span className="serif-accent" style={{ color: 'var(--accent-gold)' }}>The Go</span>
          </h2>
          <p className="section-subtitle">
            Carry <strong>Teach Me Legal</strong> from the library to the courtroom — revise Bare Acts, landmark Supreme Court ratios, and exam handbooks seamlessly on any device.
          </p>
          <ul className="app-features">
            <li><span className="check">✓</span> Instant PDF Reader & Offline Revision</li>
            <li><span className="check">✓</span> Daily Legal Maxims & Statutory Flashcards</li>
            <li><span className="check">✓</span> Synced Progress Across Desktop & Mobile</li>
          </ul>
          <div className="store-buttons">
            <button
              type="button"
              onClick={() => handleStoreClick('iOS App Store')}
              className="btn btn-gold store-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              <svg viewBox="0 0 384 512" fill="currentColor" width="18" height="18">
                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
              </svg>
              <span>iOS App Store</span>
            </button>
            <button
              type="button"
              onClick={() => handleStoreClick('Google Play')}
              className="btn btn-outline-dark store-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff', borderColor: 'rgba(255,255,255,0.28)' }}
            >
              <svg viewBox="0 0 512 512" fill="currentColor" width="18" height="18">
                <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z" />
              </svg>
              <span>Google Play</span>
            </button>
          </div>
          {appNotice && (
            <div style={{
              marginTop: '14px',
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(212, 175, 55, 0.12)',
              border: '1px solid rgba(212, 175, 55, 0.35)',
              color: '#f8fafc',
              fontSize: '0.86rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap'
            }}>
              <span>{appNotice}</span>
              <Link href="/books" style={{ color: '#e5c158', fontWeight: 700, textDecoration: 'underline' }}>
                Open Web Library →
              </Link>
            </div>
          )}
        </div>

        <div className="app-image">
          <div className="phone-mockup glass">
            <div className="phone-screen" style={{ background: '#07111e', color: '#f8fafc', justifyContent: 'space-between', padding: '20px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
                <Image src="/logo.png" alt="Teach Me Legal" width={30} height={30} style={{ borderRadius: '6px' }} />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#ffffff' }}>
                    Teach<span style={{ color: '#d4af37' }}>Me</span>Legal
                  </div>
                  <div style={{ fontSize: '0.66rem', color: '#94a3b8' }}>Chambers Pocket Companion</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: 'auto 0' }}>
                <div style={{ background: 'rgba(212, 175, 55, 0.1)', border: '1px solid rgba(212, 175, 55, 0.28)', borderRadius: '14px', padding: '14px' }}>
                  <div style={{ fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.1em', color: '#d4af37', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Daily Legal Maxim
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif-editorial)', fontStyle: 'italic', fontSize: '1.05rem', fontWeight: 700, color: '#ffffff' }}>
                    Audi Alteram Partem
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#cbd5e1', marginTop: '4px', lineHeight: 1.4 }}>
                    No person shall be condemned unheard — pillar of natural justice under Art. 14 & 21.
                  </div>
                </div>

                <div style={{ background: '#0e1b2d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: '#94a3b8', marginBottom: '6px' }}>
                    <span>Banking Law Track</span>
                    <span style={{ color: '#d4af37', fontWeight: 700 }}>78%</span>
                  </div>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
                    Sec. 138 NI Act — Demand Notice
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ width: '78%', height: '100%', background: 'linear-gradient(90deg, #cfa856, #e8c770)' }} />
                  </div>
                </div>

                <div style={{ background: '#0e1b2d', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ffffff' }}>PMLA, 2002 Quick Notes</div>
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>PDF Ready • Saved Offline</div>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10b981' }}>✓ Synced</span>
                </div>
              </div>

              <Link
                href="/books"
                style={{
                  textAlign: 'center',
                  background: 'linear-gradient(135deg, #d4af37, #c59b27)',
                  color: '#08111d',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  padding: '10px',
                  borderRadius: '10px',
                  textDecoration: 'none'
                }}
              >
                Read Notes in Browser →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AppPromotion;
