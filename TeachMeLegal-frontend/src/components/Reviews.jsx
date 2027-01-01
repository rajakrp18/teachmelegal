"use client";
import React, { useEffect, useState } from 'react';
import { IconStar } from './Icons';
import './Reviews.css';

const FALLBACK_REVIEWS = [
  {
    id: 'test-1',
    name: 'Priyanka Kashyap',
    role: 'LL.B Scholar · Delhi University',
    content:
      'What an explanation!! Tomorrow is my Constitutional Law paper and like many others I was overwhelmed, but your structured notes and lectures made every concept crystal clear.',
    rating: 5,
    course: 'Constitutional Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-2',
    name: 'Shruti Sharma',
    role: 'Judicial Services Aspirant',
    content:
      'Thank you so much Prashant Sir. Jiski kitaab dekhne ka mann tak nahi karta usko aapne mere liye ekdam asaan kar diya. The statutory charts are invaluable for judiciary preparation.',
    rating: 5,
    course: 'Banking & Financial Law',
    source: 'YouTube Video',
  },
  {
    id: 'test-3',
    name: 'Anand Kashyap',
    role: '4th Year B.A. LL.B Student',
    content:
      'Making complex Indian legal history and criminal provisions intuitive and exam-ready has helped me and my entire batch.',
    rating: 5,
    course: 'Legal History & Jurisprudence',
    source: 'YouTube Video',
  },
  {
    id: 'test-4',
    name: 'Vikramaditya Singh',
    role: 'UP PCS-J Judiciary Aspirant',
    content:
      'Adv. Prashant Jha explains case law with practical courtroom context rather than rote textbook summaries.',
    rating: 5,
    course: 'Indian Evidence Act',
    source: 'Verified Learner',
  },
  {
    id: 'test-5',
    name: 'Neha Verma',
    role: 'CLAT PG Rankholder',
    content:
      'The subject-wise notes and comparative revision charts cut my last-minute exam preparation time in half.',
    rating: 5,
    course: 'Criminal Major Acts',
    source: 'Verified Learner',
  },
  {
    id: 'test-6',
    name: 'Rohan Kapoor',
    role: 'Junior Advocate · High Court',
    content:
      'Practical guidance on drafting, bail jurisprudence, and writ practice that university syllabi rarely cover.',
    rating: 5,
    course: 'Courtroom Practice & Drafting',
    source: 'Blog Comment',
  },
];

const Reviews = () => {
  const [reviews, setReviews] = useState(FALLBACK_REVIEWS);

  useEffect(() => {
    let active = true;
    fetch('/api/testimonials', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (active && data?.success && Array.isArray(data.testimonials) && data.testimonials.length > 0) {
          setReviews(data.testimonials.slice(0, 6));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const visibleReviews = reviews.slice(0, 6);
  const featured = visibleReviews[0] || FALLBACK_REVIEWS[0];
  const secondary = visibleReviews.slice(1);

  return (
    <section className="reviews-section">
      <div className="container">
        <div className="reviews-header">
          <span className="reviews-eyebrow">VERIFIED LEARNER FEEDBACK</span>
          <h2 className="reviews-title">Student Results &amp; Reviews</h2>
          <p className="reviews-sub">
            Feedback from 100,000+ LL.B students, PCS-J candidates, CLAT aspirants, and practicing advocates learning with TeachMeLegal.
          </p>
        </div>

        <div className="reviews-editorial-layout">
          {/* Featured Student Story on Left */}
          <article className="featured-review-panel">
            <div className="featured-review-top">
              <div className="featured-stars" aria-label="5 out of 5 stars">
                {[...Array(Math.min(5, Math.max(1, Number(featured.rating) || 5)))].map((_, i) => (
                  <IconStar key={i} size={15} />
                ))}
              </div>
              <span className="featured-source-tag">{featured.source || 'Verified Learner'}</span>
            </div>

            <blockquote className="featured-quote">
              &ldquo;{featured.content}&rdquo;
            </blockquote>

            <div className="featured-author-bar">
              <div>
                <h3 className="featured-author-name">{featured.name}</h3>
                <p className="featured-author-role">{featured.role}</p>
              </div>
              <span className="featured-subject-tag">{featured.course}</span>
            </div>
          </article>

          {/* Compact Hairline-Ruled List on Right (Zero Circular Avatars) */}
          <div className="reviews-compact-list">
            {secondary.map((review) => (
              <article key={review.id} className="compact-review-item">
                <p className="compact-review-quote">&ldquo;{review.content}&rdquo;</p>
                <div className="compact-review-meta">
                  <div>
                    <strong className="compact-author-name">{review.name}</strong>
                    <span className="compact-author-role">{review.role}</span>
                  </div>
                  <span className="compact-subject-label">{review.course}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
