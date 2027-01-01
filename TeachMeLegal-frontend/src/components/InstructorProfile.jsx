"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { IconArrowRight } from './Icons';
import './InstructorProfile.css';

const InstructorProfile = () => {
  return (
    <section id="about" className="instructor-section">
      <div className="container">
        <div className="instructor-grid">
          {/* Left Column: Direct Educator Narrative */}
          <motion.div
            className="instructor-left"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <div className="chambers-eyebrow">
              <span className="chambers-eyebrow-rule" aria-hidden="true" />
              <span>TEACHMELEGAL CHAMBERS · NEW DELHI</span>
            </div>

            <h2 className="instructor-main-heading">
              Why 100,000+ Law Students Learn With Us
            </h2>

            <p className="instructor-description">
              Led by practicing Supreme Court Advocate Prashant Jha, our courses connect university doctrine directly with real courtroom practice. Instead of memorizing dense digests, students learn how statutory provisions operate in actual litigation and judicial exams.
            </p>

            <div className="instructor-highlights">
              <div className="instructor-highlight-item">
                <strong>Practitioner-Authored</strong>
                <span>Every note reflects High Court &amp; Supreme Court practice.</span>
              </div>
              <div className="instructor-highlight-item">
                <strong>Exam-Structured</strong>
                <span>Designed around LL.B semester, CLAT PG &amp; PCS-J papers.</span>
              </div>
            </div>

            <div className="instructor-cta-row">
              <Link href="/courses" className="btn btn-chambers-primary">
                <span>Browse Curriculum</span>
                <IconArrowRight size={14} />
              </Link>

              <Link href="/about" className="chambers-founder-link">
                Read Faculty Profile →
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Real Advocate Supreme Court Photo in Crisp Editorial Frame */}
          <div className="instructor-photo-col">
            <figure className="instructor-editorial-frame">
              <div className="instructor-photo-viewport">
                <Image
                  src="/prashant-jha.jpg"
                  alt="Advocate Prashant Jha outside the Supreme Court of India"
                  width={480}
                  height={560}
                  className="instructor-editorial-img"
                  priority
                />
              </div>
              <figcaption className="instructor-photo-caption">
                <strong>Adv. Prashant Jha</strong>
                <span>Supreme Court of India &amp; High Court of Delhi · Founder</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstructorProfile;
