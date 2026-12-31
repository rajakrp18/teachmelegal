"use client";
import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { IconStar, IconBookOpen, IconCheck } from './Icons';
import './Reviews.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FALLBACK_REVIEWS = [
  {
    id: 'test-1',
    name: 'Priyanka Kashyap',
    initials: 'PK',
    gradient: 'linear-gradient(135deg, #0f233c 0%, #1c3d66 100%)',
    role: 'LL.B Scholar • Delhi University',
    content:
      'What an Explanation!! Exceptionally good. Thank you so much sir. Tomorrow is my exam and just like many others I was overwhelmed, but your structured notes made every concept clear.',
    rating: 5,
    course: 'Constitutional Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-2',
    name: 'Shruti Sharma',
    initials: 'SS',
    gradient: 'linear-gradient(135deg, #6e4f11 0%, #9b731d 100%)',
    role: 'Judicial Services Aspirant',
    content:
      'Thank you so much Prashant Sir. Jiski kitaab dekhne ka mann tak nahi karta usko aapne mere liye ekdam asaan kar diya. The statutory charts are pure gold for judiciary preparation.',
    rating: 5,
    course: 'Banking & Financial Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-3',
    name: 'Anand Kashyap',
    initials: 'AK',
    gradient: 'linear-gradient(135deg, #16372c 0%, #245746 100%)',
    role: 'Law Student • 4th Year',
    content:
      'Sir I am a law student. I am really thankful to you sir for making complex legal history and IPC concepts so intuitive. It has been invaluable for me and my batchmates.',
    rating: 5,
    course: 'Legal History & Jurisprudence',
    source: 'YouTube Video',
  },
  {
    id: 'test-4',
    name: 'Vikramaditya Singh',
    initials: 'VS',
    gradient: 'linear-gradient(135deg, #4b1822 0%, #742837 100%)',
    role: 'Judiciary Aspirant • UP PCS-J',
    content:
      'Advocate Prashant Jha sir explains case laws with real courtroom litigation examples. The best, most authoritative legal learning platform for competitive exam prep!',
    rating: 5,
    course: 'Indian Evidence Act',
    source: 'Verified Learner',
  },
  {
    id: 'test-5',
    name: 'Neha Verma',
    initials: 'NV',
    gradient: 'linear-gradient(135deg, #1b2838 0%, #2e435d 100%)',
    role: 'CLAT PG Rankholder',
    content:
      'The subject-wise notes and revision charts are extremely helpful! Made my last-minute exam revision incredibly rapid and structured.',
    rating: 5,
    course: 'Criminal Major Acts',
    source: 'Verified Learner',
  },
  {
    id: 'test-6',
    name: 'Rohan Kapoor',
    initials: 'RK',
    gradient: 'linear-gradient(135deg, #2b2740 0%, #433c63 100%)',
    role: 'Junior Advocate • High Court',
    content:
      'Practical insights on drafting, bail jurisprudence, and writ petitions that university classes never cover. Essential training for every entering advocate!',
    rating: 5,
    course: 'Courtroom Practice & Drafting',
    source: 'Blog Comment',
  },
];

const Reviews = () => {
  const sectionRef = useRef(null);
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.review-card', {
          y: 24,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.reviews-grid',
            start: 'top 85%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    let active = true;
    fetch('/api/testimonials', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.testimonials)) {
          setReviews(data.testimonials.slice(0, 6));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="reviews-section" ref={sectionRef}>
      <div className="container">
        <div className="reviews-header">
          <span className="editorial-eyebrow centered">From Our Scholars &amp; YouTube Community</span>
          <h2 className="reviews-title">What Our <span className="serif-accent" style={{ color: 'var(--accent-gold)' }}>Students</span> Say</h2>
          <p className="reviews-sub">Join 100,000+ law students, judicial aspirants, and advocates learning law with clarity</p>
        </div>

        {/* Dynamic responsive 3-column grid capped at max 6 cards */}
        <div className="reviews-grid">
          {reviews.slice(0, 6).map((review) => (
            <div key={review.id} className="review-card">
              <div className="review-card-top">
                <div
                  className="review-avatar review-avatar-initials"
                  style={{ background: review.gradient || 'linear-gradient(135deg, #0f233c 0%, #1c3d66 100%)' }}
                  aria-label={review.name}
                >
                  <span className="review-initials-text">{review.initials || 'LS'}</span>
                </div>
                <div>
                  <h4 className="review-author">{review.name}</h4>
                  <span className="review-role">{review.role}</span>
                </div>
                <div className="review-rating">
                  {[...Array(Math.min(5, Math.max(1, Number(review.rating) || 5)))].map((_, i) => (
                    <IconStar key={i} size={15} className="review-star-icon" />
                  ))}
                </div>
              </div>

              <p className="review-text">&ldquo;{review.content}&rdquo;</p>

              <div className="review-card-footer">
                <span className="review-course-badge">
                  <IconBookOpen size={14} />
                  <span>{review.course}</span>
                </span>
                <span className="verified-badge">
                  <IconCheck size={13} />
                  <span>{review.source || 'Verified Learner'}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Reviews;
