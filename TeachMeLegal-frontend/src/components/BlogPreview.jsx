"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { IconArrowRight } from './Icons';
import './BlogPreview.css';

const INITIAL_PREVIEW_POSTS = [
  {
    slug: 'state-bank-of-india-act-1955',
    category: 'Banking Law',
    title: 'State Bank of India Act, 1955 — Banking Governance & Statutory Framework',
    date: 'November 1, 2025',
    readTime: '8 min read',
  },
  {
    slug: 'right-of-set-off-in-banking',
    category: 'Banking Law',
    title: "Right of Set-Off in Banking: Banker's Lien & Common Law Principles",
    date: 'October 18, 2025',
    readTime: '6 min read',
  },
  {
    slug: 'garnishee-orders-in-banking',
    category: 'CPC & Banking Law',
    title: 'Garnishee Orders Under Order 21 Rule 46 CPC: Execution & Liability',
    date: 'September 29, 2025',
    readTime: '7 min read',
  },
  {
    slug: 'why-teachmelegal-the-journey-of-making-law-simple',
    category: 'Editorial Note',
    title: 'Why TeachMeLegal: Bridging Law School Theory & Courtroom Practice',
    date: 'September 12, 2025',
    readTime: '5 min read',
  },
];

const BlogPreview = () => {
  const [posts, setPosts] = useState(INITIAL_PREVIEW_POSTS);

  useEffect(() => {
    let active = true;
    async function loadLatestPosts() {
      try {
        const res = await fetch('/api/blogs', { cache: 'no-store' });
        const data = await res.json();
        if (active && data.success && Array.isArray(data.posts) && data.posts.length > 0) {
          const mapped = data.posts.slice(0, 5).map((p) => ({
            slug: p.slug,
            category: p.category || 'Legal Research',
            title: p.title,
            date: p.date || 'Recent Brief',
            readTime: p.readTime || '6 min read',
          }));
          setPosts(mapped);
        }
      } catch (err) {
        // Fallback to curated static research entries
      }
    }
    loadLatestPosts();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="legal-works-section">
      <div className="container">
        <div className="works-header-row">
          <div>
            <span className="works-eyebrow">CHAMBERS PUBLICATIONS &amp; CASE NOTES</span>
            <h2 className="works-title">Published Chambers Research</h2>
            <p className="works-sub">
              Long-form statutory breakdowns, CPC procedure guides, and Supreme Court judgment analyses written for students and practitioners.
            </p>
          </div>
          <Link href="/blog" className="works-all-link">
            Read All Articles →
          </Link>
        </div>

        <div className="works-table-wrapper">
          <div className="works-table-head" aria-hidden="true">
            <span>Article Title</span>
            <span>Practice Area</span>
            <span>Published</span>
            <span>Read Time</span>
          </div>

          <div className="works-table-body">
            {posts.map((post) => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="works-table-row">
                <div className="row-cell-title">
                  <h3>{post.title}</h3>
                </div>

                <div className="row-cell-category">
                  <span className="cat-label">{post.category}</span>
                </div>

                <div className="row-cell-date">
                  <span>{post.date}</span>
                </div>

                <div className="row-cell-meta-action">
                  <span className="read-time-text">{post.readTime}</span>
                  <span className="row-arrow-cue" aria-hidden="true">
                    <IconArrowRight size={14} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BlogPreview;
