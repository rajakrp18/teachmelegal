"use client";
import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  IconPlay,
  IconGraduationCap,
  IconShieldCheck
} from './Icons';
import './Hero.css';

const HeroCanvas = dynamic(() => import('./HeroCanvas'), { ssr: false });

const Hero = () => {
  const heroRef = useRef(null);

  return (
    <section className="hero" id="home" ref={heroRef}>
      <div className="container hero-container">
        {/* Left Column: Direct Legal Education Proposition */}
        <motion.div
          className="hero-content"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <div className="hero-kicker">
            <span className="hero-kicker-rule" aria-hidden="true" />
            <span>SUPREME COURT PRACTICE • ADV. PRASHANT JHA</span>
          </div>

          <h1 className="hero-title">
            Practical Indian Law Courses for LL.B, Judiciary &amp; CLAT
          </h1>

          <p className="hero-subtitle">
            Master Bare Acts, statutory interpretation, and landmark Supreme Court judgments through structured lectures and concise, litigation-informed study notes.
          </p>

          <div className="hero-actions">
            <Link href="/courses" className="btn hero-cta-btn">
              <span>Explore Courses</span>
            </Link>

            <a
              href="https://www.youtube.com/watch?v=hy5ji_1vu2M"
              target="_blank"
              rel="noopener noreferrer"
              className="btn hero-secondary-btn"
            >
              <IconPlay size={13} />
              <span>Watch Free Lecture</span>
            </a>
          </div>

          <div className="hero-trust-strip">
            <div className="hero-trust-item">
              <span className="trust-check-icon"><IconShieldCheck size={15} /></span>
              <span>Supreme Court &amp; High Court Bar Standards</span>
            </div>
            <div className="hero-trust-item">
              <span className="trust-check-icon"><IconGraduationCap size={15} /></span>
              <span>Judiciary, CLAT &amp; LL.B Syllabus Aligned</span>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Existing 3D Golden Weighing Scale (Preserved) */}
        <div className="hero-visual">
          <div className="hero-portrait-frame hero-3d-frame">
            <HeroCanvas triggerRef={heroRef} />
          </div>
        </div>
      </div>

      {/* Crisp Editorial Hairline Metrics Strip (No Floating Pill Box / Glow) */}
      <div className="hero-metrics-strip">
        <div className="container metrics-grid">
          <div className="metric-item">
            <div className="metric-text">
              <strong>10+ Years</strong>
              <span>Courtroom &amp; Teaching Experience</span>
            </div>
          </div>

          <div className="metric-divider" aria-hidden="true" />

          <div className="metric-item">
            <div className="metric-text">
              <strong>95%</strong>
              <span>Student Exam Success Rate</span>
            </div>
          </div>

          <div className="metric-divider" aria-hidden="true" />

          <div className="metric-item">
            <div className="metric-text">
              <strong>100,000+</strong>
              <span>Law Students &amp; Aspirants</span>
            </div>
          </div>

          <div className="metric-divider" aria-hidden="true" />

          <div className="metric-item">
            <div className="metric-text">
              <strong>100%</strong>
              <span>Updated Bare Act Syllabus</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
