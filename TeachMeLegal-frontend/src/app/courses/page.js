"use client";
import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ChambersDeskNote from '../../components/ChambersDeskNote';
import { useCart } from '../../context/CartContext';
import { IconSearch, IconEye } from '../../components/Icons';
import PdfPreviewModal from '../../components/PdfPreviewModal';
import { mergeCoursesAndBooks } from '../../lib/catalogMerge';
import './courses.css';

const DEFAULT_COURSES = [
  {
    id: "book-1",
    title: 'Prevention of Money Laundering Act, 2002',
    category: 'Exam Materials',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/money-laundering-act-2002.png',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-2",
    title: 'Question Bank of Indian Legal and Constitutional History',
    category: 'Question Bank',
    originalPrice: '₹199.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-constitutional-history.png',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-3",
    title: 'Question Bank of Environmental Law',
    category: 'Question Bank',
    originalPrice: '₹199.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-environmental-law.png',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-4",
    title: 'Question Bank of Jurisprudence',
    category: 'Question Bank',
    originalPrice: '₹149.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/question-bank-jurisprudence.png',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-5",
    title: 'Revision Book of Jurisprudence',
    category: 'Revision Chart',
    originalPrice: '₹350.00',
    salePrice: '₹45.00',
    numericPrice: 45,
    badge: 'Sale!',
    image: '/books/revision-jurisprudence.jpeg',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-6",
    title: 'Jurisprudence Notes',
    category: 'Subject wise Notes',
    originalPrice: '₹600.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/jurisprudence-notes.jpg',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-7",
    title: 'Banking Law Notes',
    category: 'Subject wise Notes',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/banking-law-notes.jpg',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-8",
    title: 'Environmental Law in India',
    category: 'Exam Materials',
    originalPrice: '₹299.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/environmental-law-in-india.png',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-9",
    title: 'Revision Book of Environmental Law',
    category: 'Revision Chart',
    originalPrice: '₹249.00',
    salePrice: '₹49.00',
    numericPrice: 49,
    badge: 'Sale!',
    image: '/books/revision-environmental-law.jpeg',
    author: 'Adv. Prashant Jha',
    active: true
  },
  {
    id: "book-10",
    title: 'Indian Legal & Constitutional History',
    category: 'Subject wise Notes',
    originalPrice: '₹399.00',
    salePrice: '₹99.00',
    numericPrice: 99,
    badge: 'Sale!',
    image: '/books/indian-legal-constitutional-history.png',
    author: 'Adv. Prashant Jha',
    active: true
  }
];

function getItemPrice(item) {
  if (typeof item?.numericPrice === 'number' && !Number.isNaN(item.numericPrice)) {
    return item.numericPrice;
  }
  const parsed = parseFloat(String(item?.salePrice || item?.price || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 99;
}

export default function CoursesPage() {
  const { addToCart, user } = useCart();
  const [coursesList, setCoursesList] = useState(DEFAULT_COURSES);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxSliderPrice, setMaxSliderPrice] = useState(199);
  const [priceRange, setPriceRange] = useState(199);
  const [addedIds, setAddedIds] = useState([]);
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadCoursesData() {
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
          setCoursesList(combined);
          const highest = Math.max(199, ...combined.map(getItemPrice));
          setMaxSliderPrice(highest);
          setPriceRange(highest);
        }
      } catch (err) {
        // Fallback to static list
      }
    }
    loadCoursesData();
    return () => {
      active = false;
    };
  }, [user?.email]);

  const categoriesList = useMemo(() => {
    const counts = new Map();
    for (const item of coursesList) {
      const cat = String(item.category || 'Exam Materials').trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [coursesList]);

  const filtered = coursesList.filter(course => {
    const matchesCategory = activeCategory === 'All' || String(course.category || '').toLowerCase().trim() === activeCategory.toLowerCase().trim();
    const matchesSearch = !searchQuery || String(course.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = getItemPrice(course) <= priceRange;
    return matchesCategory && matchesSearch && matchesPrice;
  });

  const handleAddToCart = (course) => {
    const itemId = course.id || course._id || course.title;
    addToCart(course);
    setAddedIds(prev => [...prev, itemId]);
    setTimeout(() => {
      setAddedIds(prev => prev.filter(id => id !== itemId));
    }, 2000);
  };

  return (
    <main className="courses-page-wrapper">
      <Navbar />

      {/* Top Hero Banner Section */}
      <section className="courses-hero-section">
        <div className="courses-hero-container">
          <span className="editorial-eyebrow centered">
            Chambers Library · Curated Editions
          </span>
          <h1 className="courses-hero-title">
            Master Indian Law with <span className="gold-highlight">Structured Courses</span>
          </h1>
          <p className="courses-hero-subtitle">
            Practical video lectures, exam revision charts, and courtroom case study guides created by practicing Advocate Prashant Jha.
          </p>
        </div>
      </section>

      {/* Storefront Catalog Area (Sidebar + Grid) */}
      <section className="storefront-section">
        <div className="container storefront-container">

          {/* Left Sidebar */}
          <aside className="storefront-sidebar">

            {/* Search Courses */}
            <div className="sidebar-box search-box">
              <h4 className="sidebar-box-title">Search Courses..</h4>
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="sidebar-search-input"
                />
                <button className="search-submit-btn" type="button" aria-label="Search">
                  <IconSearch size={16} />
                </button>
              </div>
            </div>

            {/* Price Filter */}
            <div className="sidebar-box filter-box">
              <h4 className="sidebar-box-title">Filter</h4>
              <div className="price-slider-wrapper">
                <input
                  type="range"
                  min="40"
                  max={maxSliderPrice}
                  value={priceRange}
                  onChange={(e) => setPriceRange(Number(e.target.value))}
                  className="price-range-slider"
                />
                <div className="price-slider-labels">
                  <span className="price-badge">₹40</span>
                  <span className="price-badge active-price">₹{priceRange}</span>
                </div>
              </div>
              <button
                type="button"
                className="btn-apply-filter"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                  setPriceRange(maxSliderPrice);
                }}
              >
                Reset Filter
              </button>
            </div>

            {/* Categories */}
            <div className="sidebar-box categories-box">
              <h4 className="sidebar-box-title">Categories</h4>
              <ul className="categories-list">
                <li
                  className={`category-item ${activeCategory === 'All' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('All')}
                >
                  <span className="cat-name">All Products</span>
                  <span className="cat-count">({coursesList.length})</span>
                </li>
                {categoriesList.map(cat => (
                  <li
                    key={cat.name}
                    className={`category-item ${activeCategory === cat.name ? 'active' : ''}`}
                    onClick={() => setActiveCategory(cat.name)}
                  >
                    <span className="cat-name">{cat.name}</span>
                    <span className="cat-count">({cat.count})</span>
                  </li>
                ))}
              </ul>
            </div>

            <ChambersDeskNote
              quote="“Add any 3 study notes to your bag to unlock a 10% Scholar Bundle discount automatically.”"
            />

          </aside>

          {/* Right Product Grid Area */}
          <div className="storefront-main">

            {filtered.length === 0 ? (
              <div className="books-empty-state">
                <span className="empty-icon">
                  <IconSearch size={36} />
                </span>
                <h3>No Courses Found</h3>
                <p>We couldn&apos;t find any courses matching your filter criteria.</p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveCategory('All'); setPriceRange(maxSliderPrice); }}
                  className="btn-reset-filters"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="products-grid">
                {filtered.map(course => {
                  const courseId = course.id || course._id || course.title;
                  const isAdded = addedIds.includes(courseId);
                  return (
                    <div key={courseId} className="product-card">
                      <div className="card-top-image">
                        {course.badge && <span className="sale-ribbon">{course.badge}</span>}
                        <Link href={`/books/${encodeURIComponent(courseId)}`} className="card-top-link">
                          <img
                            src={course.image}
                            alt={course.title}
                            className="book-cover-image"
                          />
                        </Link>
                      </div>

                      <div className="card-body">
                        <div className="product-pricing">
                          {course.originalPrice && (
                            <span className="original-price">{course.originalPrice}</span>
                          )}
                          <span className="sale-price">{course.salePrice}</span>
                        </div>

                        <Link href={`/books/${encodeURIComponent(courseId)}`} style={{ textDecoration: 'none' }}>
                          <h3 className="product-title" title={course.title}>
                            {course.title}
                          </h3>
                        </Link>

                        {course.hasPdf && course.isUnlocked ? (
                          <button
                            type="button"
                            onClick={() => setPreviewItem(course)}
                            style={{
                              width: '100%',
                              marginBottom: '8px',
                              padding: '7px 12px',
                              borderRadius: '10px',
                              border: '1px solid rgba(207, 168, 86, 0.45)',
                              background: 'rgba(207, 168, 86, 0.12)',
                              color: '#cfa856',
                              fontSize: '0.8rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px'
                            }}
                          >
                            <IconEye size={14} />
                            <span>Open Full PDF</span>
                          </button>
                        ) : course.hasPdf ? (
                          <div
                            style={{
                              width: '100%',
                              marginBottom: '8px',
                              padding: '6px 10px',
                              borderRadius: '10px',
                              border: '1px dashed rgba(148, 163, 184, 0.3)',
                              background: 'rgba(148, 163, 184, 0.06)',
                              color: 'var(--text-secondary)',
                              fontSize: '0.75rem',
                              fontWeight: 600,
                              textAlign: 'center',
                            }}
                          >
                            PDF Included · Unlocks After Purchase
                          </div>
                        ) : null}

                        <button
                          type="button"
                          className={`btn-add-cart-main ${isAdded ? 'added' : ''}`}
                          onClick={() => handleAddToCart(course)}
                        >
                          {isAdded ? '✓ Added' : 'Add to Cart'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>
      </section>

      <PdfPreviewModal
        isOpen={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        book={previewItem}
        onAddToCart={(item) => handleAddToCart(item)}
      />

      <Footer />
    </main>
  );
}
