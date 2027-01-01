"use client";
import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { IconArrowRight, IconScales } from './Icons';
import './InstructorProfile.css';

const InstructorProfile = () => {
  return (
    <section id="about" className="instructor-section">
      <div className="container">
        <div className="instructor-grid">
          {/* Left Column: Chambers Narrative & Actions */}
          <motion.div
            className="instructor-left"
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="chambers-eyebrow">CHAMBERS OF ADV. PRASHANT JHA</span>

            <h2 className="instructor-main-heading">
              Built On Integrity,<br />
              Driven By Justice
            </h2>

            <p className="instructor-description">
              Master the intricacies of Indian jurisprudence through litigation-tested curriculum and authoritative legal notes, engineered for modern legal professionals and aspirants.
            </p>

            <div className="instructor-cta-row">
              <Link href="/courses" className="btn btn-chambers-outline">
                <span>Explore Modules</span>
                <IconArrowRight size={14} />
              </Link>

              <Link href="/about" className="chambers-founder-pill">
                <span className="chambers-founder-icon" aria-hidden="true">
                  <IconScales size={14} />
                </span>
                <span><strong>Adv. Prashant Jha</strong> · Founder</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Advocate Prashant Jha Organic Blob Portrait */}
          <motion.div
            className="instructor-blob-stage"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            <div className="instructor-blob-frame">
              <div className="instructor-blob-halo" aria-hidden="true" />
              <Image
                src="/prashant-jha.jpg"
                alt="Advocate Prashant Jha at Supreme Court of India"
                width={420}
                height={520}
                className="instructor-blob-photo"
                priority
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default InstructorProfile;
