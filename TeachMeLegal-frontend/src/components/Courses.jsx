"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import PdfPreviewModal from './PdfPreviewModal';
import { IconEye, IconArrowRight } from './Icons';
import { useCart } from '../context/CartContext';
import { mergeCoursesAndBooks } from '../lib/catalogMerge';
import './Courses.css';

const REAL_BOOKS = [
  {
    id: 'book-1',
    title: 'Prevention of Money Laundering Act, 2002',
    category: 'EXAM MATERIALS',
    type: 'Book',
    modulesLabel: '10 Statutory Chapters',
    language: 'English / Hindi',
    image: '/books/money-laundering-act-2002.png',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Statutory commentary, leading Supreme Court ratios, and exam-ready PMLA revision notes.'
  },
  {
    id: 'book-7',
    title: 'Banking Law Notes',
    category: 'SUBJECT NOTES',
    type: 'Book',
    modulesLabel: '14 Study Units',
    language: 'English / Hindi',
    image: '/books/banking-law-notes.jpg',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Complete coverage of SBI Act 1955, NI Act Sec. 138, garnishee orders, and RBI regulations.'
  },
  {
    id: 'book-6',
    title: 'Jurisprudence Notes',
    category: 'SUBJECT NOTES',
    type: 'Book',
    modulesLabel: '12 Core Modules',
    language: 'English / Hindi',
    image: '/books/jurisprudence-notes.jpg',
    price: '₹600',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Analytical, historical, sociological, and philosophical schools mapped to landmark precedents.'
  },
  {
    id: 'book-8',
    title: 'Environmental Law in India',
    category: 'EXAM MATERIALS',
    type: 'Book',
    modulesLabel: '9 Case Compendiums',
    language: 'English / Hindi',
    image: '/books/environmental-law-in-india.png',
    price: '₹299',
    salePrice: '₹99',
    numericPrice: 99,
    description: 'Environmental Protection Act, NGT principles, constitutional remedies, and public trust doctrine.'
  },
  {
    id: 'book-2',
    title: 'Question Bank of Legal History',
    category: 'QUESTION BANK',
    type: 'Book',
    modulesLabel: '180+ Solved Q&A',
    language: 'English / Hindi',
    image: '/books/question-bank-constitutional-history.png',
    price: '₹199',
    salePrice: '₹49',
    numericPrice: 49,
    description: 'Previous year university & judiciary questions with structured model answer frameworks.'
  },
  {
    id: 'book-5',
    title: 'Revision Book of Jurisprudence',
    category: 'REVISION CHART',
    type: 'Book',
    modulesLabel: '6 Summary Charts',
    language: 'English / Hindi',
    image: '/books/revision-jurisprudence.jpeg',
    price: '₹350',
    salePrice: '₹45',
    numericPrice: 45,
    description: 'Concise comparative jurists tables and rapid exam revision sheets for LL.B and PCS-J.'
  }
];

function getModuleMeta(item, idx) {
  if (item.modulesLabel) return item.modulesLabel;
  const cat = String(item.category || '').toUpperCase();
  if (cat.includes('QUESTION')) return '150+ Solved Q&A';
  if (cat.includes('CHART') || cat.includes('REVISION')) return '8 Revision Charts';
  if (cat.includes('COURSE')) return '12 Video Modules';
  const fallbackUnits = [10, 14, 12, 9, 11, 8];
  return `${fallbackUnits[idx % fallbackUnits.length]} Study Units`;
}

const Courses = () => {
  const [courses, setCourses] = useState(REAL_BOOKS);
  const [selectedBookForPreview, setSelectedBookForPreview] = useState(null);
  const { addToCart, setIsCartOpen, user } = useCart();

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
          const mapped = combined.slice(0, 6).map((item, idx) => ({
            ...item,
            category: String(item.category || 'COURSE').toUpperCase(),
            modulesLabel: getModuleMeta(item, idx),
            language: item.language || 'Hindi / English',
            description:
              item.description ||
              'Structured Indian law study notes and statutory frameworks authored by Adv. Prashant Jha.',
          }));
          setCourses(mapped);
        }
      } catch (err) {
        // Keep seeded fallback catalog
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
    <section id="courses" className="courses-section">
      <div className="container">
        <div className="courses-header-row">
          <div>
            <span className="courses-eyebrow">CURRICULUM &amp; STUDY NOTES</span>
            <h2 className="courses-section-title">
              Structured Law Courses &amp; Statutory Guides
            </h2>
            <p className="courses-section-sub">
              Topic-wise PDF notes, solved question banks, and courses tailored for Indian university exams, CLAT, and Judicial Services.
            </p>
          </div>
          <Link href="/courses" className="courses-browse-link">
            View Full Catalog →
          </Link>
        </div>

        <div className="courses-catalog-grid">
          {courses.map((item, idx) => (
            <article key={item.id} className="course-editorial-card">
              <div className="course-thumb-16x9">
                <img src={item.image} alt={item.title} className="course-thumb-img" />
                {item.isUnlocked && item.hasPdf && (
                  <button
                    type="button"
                    className="btn-sample-badge"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBookForPreview(item);
                    }}
                    title="Read Full PDF"
                  >
                    <IconEye size={13} />
                  </button>
                )}
              </div>

              <div className="course-card-body">
                <div>
                  <span className="course-cat-label">{item.category}</span>
                  <Link href={`/books/${encodeURIComponent(item.id)}`} className="course-card-title-link">
                    <h3 className="course-card-title">{item.title}</h3>
                  </Link>
                  <p className="course-card-desc">{item.description}</p>
                </div>

                <div>
                  <div className="course-meta-row">
                    <span>{item.modulesLabel || getModuleMeta(item, idx)}</span>
                    <span className="course-meta-sep" aria-hidden="true">·</span>
                    <span>{item.language || 'Hindi / English'}</span>
                  </div>

                  <div className="course-footer-row">
                    <div className="course-price-group">
                      <strong>{item.salePrice || item.price}</strong>
                      {item.originalPrice && (
                        <span className="course-original-price">{item.originalPrice}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="course-add-btn"
                      onClick={() => handleAddToCart(item)}
                      aria-label={`Add ${item.title} to study bag`}
                    >
                      <span>Add to Bag</span>
                      <IconArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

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
