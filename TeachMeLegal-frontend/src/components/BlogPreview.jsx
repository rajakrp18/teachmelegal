"use client";
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { IconArrowUpRight } from './Icons';
import './BlogPreview.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const INITIAL_PREVIEW_POSTS = [
  {
    slug: 'state-bank-of-india-act-1955',
    category: 'BANKING LAW',
    title: 'State Bank of India Act, 1955 — Banking Governance & Law',
    date: 'NOV 2021',
    author: 'Advocate Prashant Jha',
  },
  {
    slug: 'right-of-set-off-in-banking',
    category: 'BANKING LAW',
    title: 'Right of Set-Off in Banking: Statutory & Common Law Principles',
    date: 'OCT 2021',
    author: 'Advocate Prashant Jha',
  },
  {
    slug: 'why-teachmelegal-the-journey-of-making-law-simple',
    category: 'TEACHMELEGAL',
    title: 'Why Teachmelegal? – The Journey Of Making Law Simple',
    date: 'SEP 2025',
    author: 'Advocate Prashant Jha',
  },
];

const BlogPreview = () => {
  const sectionRef = useRef(null);
  const [posts, setPosts] = useState(INITIAL_PREVIEW_POSTS);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.works-table-row', {
          y: 18,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.works-table-body',
            start: 'top 88%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  useEffect(() => {
    async function loadLatestPosts() {
      try {
        const res = await fetch('/api/blogs');
        const data = await res.json();
        if (data.success && data.posts && data.posts.length > 0) {
          const mapped = data.posts.slice(0, 4).map(p => ({
            slug: p.slug,
            category: (p.category || 'LEGAL ARTICLE').toUpperCase(),
            title: p.title,
            date: p.date || 'SEP 2025',
            author: p.author || 'Advocate Prashant Jha'
          }));
          setPosts(mapped);
        }
      } catch (err) {
        // Fallback to static initial preview posts
      }
    }
    loadLatestPosts();
  }, []);

  return (
    <section className="legal-works-section" ref={sectionRef}>
      <div className="container">
        {/* Header Row */}
        <div className="works-header-row">
          <div>
            <span className="editorial-eyebrow">Published Chambers Research</span>
            <h2 className="works-title">Some Of My <span className="serif-accent" style={{ color: 'var(--accent-gold)' }}>Legal Works</span></h2>
          </div>

          <div className="works-header-right">
            <p className="works-sub">
              Explore a curated selection of legal articles, case analyses, and landmark statute guides written by Advocate Prashant Jha.
            </p>
            <Link href="/blog" className="btn btn-gold">
              <span>See All Articles</span>
              <span className="btn-arrow-icon"><IconArrowUpRight size={13} /></span>
            </Link>
          </div>
        </div>

        {/* Minimalist Works Table */}
        <div className="works-table-wrapper">
          <div className="works-table-header">
            <span className="col-title">Title</span>
            <span className="col-category">Category</span>
            <span className="col-date">Date</span>
            <span className="col-action">Action</span>
          </div>

          <div className="works-table-body">
            {posts.map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="works-table-row">
                <div className="row-cell-title">
                  <h3>{post.title}</h3>
                </div>

                <div className="row-cell-category">
                  <span className="cat-capsule">{post.category}</span>
                </div>

                <div className="row-cell-date">
                  <span>{post.date}</span>
                </div>

                <div className="row-cell-action">
                  <span className="row-arrow-circle"><IconArrowUpRight size={14} /></span>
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
