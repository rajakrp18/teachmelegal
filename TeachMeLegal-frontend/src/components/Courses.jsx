"use client";
import React, { useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import PdfPreviewModal from './PdfPreviewModal';
import { IconEye, IconArrowUpRight } from './Icons';
import { useCart } from '../context/CartContext';
import { mergeCoursesAndBooks } from '../lib/catalogMerge';
import './Courses.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const REAL_BOOKS = [
  {
    id: "book-1",
    title: 'Prevention of Money Laundering Act, 2002',
    category: 'EXAM MATERIALS',
    type: 'Book',
    image: '/books/money-laundering-act-2002.png',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Comprehensive statutory guide, key case laws, and exam notes for Money Laundering Act 2002.'
  },
  {
    id: "book-7",
    title: 'Banking Law Notes',
    category: 'SUBJECT NOTES',
    type: 'Book',
    image: '/books/banking-law-notes.jpg',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Complete Banking Law study notes, SBI Act 1955, rights of set-off, and RBI regulation.'
  },
  {
    id: "book-6",
    title: 'Jurisprudence Notes',
    category: 'SUBJECT NOTES',
    type: 'Book',
    image: '/books/jurisprudence-notes.jpg',
    price: '₹600',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Master legal theory, schools of jurisprudence, rights, duties, and judicial precedents.'
  },
  {
    id: "book-8",
    title: 'Environmental Law in India',
    category: 'EXAM MATERIALS',
    type: 'Book',
    image: '/books/environmental-law-in-india.png',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Comprehensive guide to Environmental Protection Act, NGT judgments, and constitutional writs.'
  },
  {
    id: "book-2",
    title: 'Question Bank of Legal History',
    category: 'QUESTION BANK',
    type: 'Book',
    image: '/books/question-bank-constitutional-history.png',
    price: '₹199',
    salePrice: '₹49',
    numericPrice: 49,
    description: 'High-yield previous year question bank with solved model answers for constitutional history.'
  },
  {
    id: "book-5",
    title: 'Revision Book of Jurisprudence',
    category: 'REVISION CHART',
    type: 'Book',
    image: '/books/revision-jurisprudence.jpeg',
    price: '₹350',
    salePrice: '₹45',
    numericPrice: 45,
    description: 'Quick revision charts and exam summaries for last-minute judiciary preparation.'
  }
];

const Courses = () => {
  const sectionRef = useRef(null);
  const [courses, setCourses] = useState(REAL_BOOKS);
  const [selectedBookForPreview, setSelectedBookForPreview] = useState(null);
  const { addToCart, setIsCartOpen, user } = useCart();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.practice-card', {
          y: 28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.practice-cards-grid',
            start: 'top 85%',
            once: true,
          },
        });
      });
      return () => mm.revert();
    },
    { scope: sectionRef }
  );

  React.useEffect(() => {
    let active = true;
    async function loadCatalog() {
      try {
        const [coursesRes, booksRes] = await Promise.all([
          fetch('/api/courses', { cache: 'no-store' }),
          fetch('/api/books', { cache: 'no-store' }),
        ]);
        const coursesData = coursesRes.ok ? await coursesRes.json().catch(() => null) : null;
        const booksData = booksRes.ok ? await booksRes.json().catch(() => null) : null;
        const combined = mergeCoursesAndBooks(
          coursesData?.courses || [],
          booksData?.books || []
        );
        if (active && combined.length > 0) {
          const mapped = combined.slice(0, 6).map((item) => ({
            ...item,
            category: String(item.category || 'COURSE').toUpperCase(),
            description:
              item.description ||
              'Structured law notes and exam revision chart by Advocate Prashant Jha.',
          }));
          setCourses(mapped);
        }
      } catch (err) {
        // Fallback to real static books list
      }
    }
    loadCatalog();
    return () => {
      active = false;
    };
  }, [user?.email]);

  const handleAddToCart = (course) => {
    addToCart(course);
    setIsCartOpen(true);
  };

  return (
    <section id="courses" className="courses-section" ref={sectionRef}>
      <div className="container">
        {/* Dark Rounded Container Box */}
        <div className="dark-container-wrapper">

          {/* Section Header */}
          <div className="courses-header-row">
            <div>
              <span className="editorial-eyebrow">Curated Academic Curriculum</span>
              <h2 className="dark-section-title">Master Indian Law</h2>
            </div>

            <div className="header-right-controls">
              <p className="dark-section-sub">
                Explore curated legal courses, statutory study books, and judiciary exam charts created by practicing Advocate Prashant Jha.
              </p>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="practice-cards-grid">
              {courses.map((item) => (
                <div 
                  key={item.id}
                  className={`practice-card ${item.featured ? 'featured-active' : ''}`}
                >
                  {/* Card Image Banner - Uncropped Full View */}
                  <div className="card-image-wrapper">
                    <img src={item.image} alt={item.title} className="card-book-img" />
                    <div className="card-overlay" />
                    <span className="category-pill-tag">{item.category}</span>

                    {item.isUnlocked && item.hasPdf && (
                      <button 
                        className="btn-sample-badge"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedBookForPreview(item);
                        }}
                      >
                        <span className="sample-icon-wrap"><IconEye size={12} /></span>
                        <span>Read Full PDF</span>
                      </button>
                    )}
                  </div>

                  {/* Card Content Body */}
                  <div className="card-content-body">
                    <h3 className="card-title">{item.title}</h3>
                    <p className="card-snippet">{item.description}</p>
                    
                    <div className="card-footer-action">
                      <div className="price-tag">
                        <strong>{item.salePrice || item.price}</strong>
                        {item.originalPrice && <span className="original-price">{item.originalPrice}</span>}
                      </div>

                      <button 
                        type="button"
                        className="btn-circle-arrow"
                        onClick={() => handleAddToCart(item)}
                        aria-label={`Add ${item.title} to study bag`}
                        title="Add to Study Bag"
                      >
                        <IconArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* PDF Sample Flipbook Modal */}
      <PdfPreviewModal
        isOpen={Boolean(selectedBookForPreview)}
        onClose={() => setSelectedBookForPreview(null)}
        book={selectedBookForPreview}
        onAddToCart={(book) => handleAddToCart(book)}
      />
    </section>
  );
};

export default Courses;
