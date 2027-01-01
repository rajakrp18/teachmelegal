"use client";
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import './AppPromotion.css';

const AppPromotion = () => {
  const [appNotice, setAppNotice] = useState('');

  const handleStoreClick = (storeName) => {
    setAppNotice(
      `${storeName} mobile app is coming soon — access the complete PDF Library & Notes directly in your browser today.`
    );
  };

  return (
    <section className="app-promotion" id="app">
      <div className="container app-container">
        <div className="app-content">
          <span className="app-eyebrow">POCKET REVISION COMPANION</span>
          <h2 className="app-section-title">
            Study Bare Acts &amp; Lectures Anywhere
          </h2>
          <p className="app-section-subtitle">
            Carry <strong>Teach Me Legal</strong> from the university library to the High Court corridor—revise Bare Acts, landmark Supreme Court ratios, and exam handbooks on any screen.
          </p>

          <ul className="app-features">
            <li><span className="check" aria-hidden="true">✓</span> Instant PDF Reader &amp; Offline Revision</li>
            <li><span className="check" aria-hidden="true">✓</span> Daily Legal Maxims &amp; Statutory Flashcards</li>
            <li><span className="check" aria-hidden="true">✓</span> Synced Progress Across Desktop &amp; Mobile</li>
          </ul>

          <div className="store-buttons">
            <button
              type="button"
              onClick={() => handleStoreClick('iOS App Store')}
              className="btn app-btn-primary store-btn"
            >
              <svg viewBox="0 0 384 512" fill="currentColor" width="16" height="16">
                <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
              </svg>
              <span>iOS App Store</span>
            </button>

            <button
              type="button"
              onClick={() => handleStoreClick('Google Play')}
              className="btn app-btn-outline store-btn"
            >
              <svg viewBox="0 0 512 512" fill="currentColor" width="16" height="16">
                <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z" />
              </svg>
              <span>Google Play</span>
            </button>
          </div>

          {appNotice && (
            <div className="app-notice-box">
              <span>{appNotice}</span>
              <Link href="/books">Open Web Library →</Link>
            </div>
          )}
        </div>

        {/* Upright, Straight-On Realistic Phone Frame (No Tilt / No Glow Outline) */}
        <div className="app-image">
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="phone-topbar">
                <Image src="/logo.png" alt="Teach Me Legal" width={28} height={28} style={{ borderRadius: '6px' }} />
                <div>
                  <div className="phone-brand-name">TeachMeLegal</div>
                  <div className="phone-brand-sub">Chambers Study Reader</div>
                </div>
              </div>

              <div className="phone-content-stack">
                <div className="phone-maxim-card">
                  <div className="phone-card-kicker">Daily Legal Maxim</div>
                  <div className="phone-maxim-title">Audi Alteram Partem</div>
                  <p className="phone-maxim-desc">
                    No person shall be condemned unheard—foundation of natural justice under Articles 14 &amp; 21.
                  </p>
                </div>

                <div className="phone-module-card">
                  <div className="phone-module-meta">
                    <span>Banking Law Track</span>
                    <strong>78%</strong>
                  </div>
                  <div className="phone-module-title">Sec. 138 NI Act — Demand Notice</div>
                  <div className="phone-progress-track">
                    <div className="phone-progress-fill" style={{ width: '78%' }} />
                  </div>
                </div>

                <div className="phone-module-card phone-note-row">
                  <div>
                    <div className="phone-module-title">PMLA, 2002 Quick Notes</div>
                    <div className="phone-note-sub">PDF Ready · Saved Offline</div>
                  </div>
                  <span className="phone-synced-badge">✓ Synced</span>
                </div>
              </div>

              <Link href="/books" className="phone-bottom-cta">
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
