"use client";
import React, { useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { IconArrowRight } from './Icons';
import './InstructorProfile.css';

const HeroCanvas = dynamic(() => import('./HeroCanvas'), { ssr: false });

const InstructorProfile = () => {
  const sectionRef = useRef(null);

  return (
    <section id="about" className="instructor-section" ref={sectionRef}>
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
                Adv. Prashant Jha · Founder
              </Link>
            </div>
          </motion.div>

          {/* Right Column: Deconstructed 3D Scales on Scroll */}
          <div className="instructor-3d-stage">
            <HeroCanvas triggerRef={sectionRef} initialProgress={0.85} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default InstructorProfile;
