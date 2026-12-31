"use client";
import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ChambersDeskNote from '../../components/ChambersDeskNote';
import { useCart } from '../../context/CartContext';
import { IconSearch, IconEye } from '../../components/Icons';
import PdfPreviewModal from '../../components/PdfPreviewModal';
import { normalizeCatalogItem } from '../../lib/catalogMerge';
import './books.css';

const DEFAULT_BOOKS = [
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

function getBookNumericPrice(book) {
  if (typeof book?.numericPrice === 'number' && !Number.isNaN(book.numericPrice)) {
    return book.numericPrice;
  }
  const parsed = parseFloat(String(book?.salePrice || book?.price || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 99;
}

export default function BooksPage() {
  const { addToCart, user } = useCart();
  const [booksList, setBooksList] = useState(DEFAULT_BOOKS);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxSliderPrice, setMaxSliderPrice] = useState(199);
  const [priceRange, setPriceRange] = useState(199);
  const [addedIds, setAddedIds] = useState([]);
  const [previewBook, setPreviewBook] = useState(null);

  useEffect(() => {
    async function loadBooks() {
      try {
        const res = await fetch('/api/books', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.books && data.books.length > 0) {
          const activeItems = data.books
            .filter(b => b.active !== false)
            .map(b => normalizeCatalogItem(b, 'book'));
          setBooksList(activeItems);
          const highest = Math.max(199, ...activeItems.map(getBookNumericPrice));
          setMaxSliderPrice(highest);
          setPriceRange(highest);
        }
      } catch (err) {
        console.error('Failed to load books from server:', err);
      }
    }
    loadBooks();
  }, [user?.email]);

  const categoriesList = useMemo(() => {
    const counts = new Map();
    for (const item of booksList) {
      const cat = String(item.category || 'Exam Materials').trim();
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [booksList]);

  const filtered = booksList.filter(book => {
    const matchesCategory = activeCategory === 'All' || String(book.category || '').toLowerCase().trim() === activeCategory.toLowerCase().trim();
    const matchesSearch = !searchQuery || String(book.title || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPrice = getBookNumericPrice(book) <= priceRange;
    return matchesCategory && matchesSearch && matchesPrice;
  });

  const handleAddToCart = (book) => {
    const bookId = book.id || book._id || book.title;
    addToCart(book);
    setAddedIds(prev => [...prev, bookId]);
    setTimeout(() => {
      setAddedIds(prev => prev.filter(id => id !== bookId));
    }, 2000);
  };

  return (
    <main className="books-page-wrapper">
      <Navbar />

      {/* Top Banner / Hero Header */}
      <section className="books-hero-header">
        <div className="hero-overlay"></div>
        <div className="container hero-content">
          <span className="editorial-eyebrow centered">Chambers Library · Digital Editions</span>
          <h1 className="hero-main-title" style={{ marginTop: '12px' }}>
            Legal Books &amp; <span className="gold-highlight">Study Notes</span>
          </h1>
        </div>
      </section>

      {/* Main Storefront Area (Sidebar + Grid) */}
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
                <button className="search-submit-btn" aria-label="Search">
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
                  <span className="cat-count">({booksList.length})</span>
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

          </aside>

          {/* Right Product Grid Area */}
          <div className="storefront-main">

            {filtered.length === 0 ? (
              <div className="books-empty-state">
                <span className="empty-icon">
                  <IconSearch size={36} />
                </span>
                <h3>No Courses or Books Found</h3>
                <p>We couldn&apos;t find any items matching your filter criteria.</p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveCategory('All'); setPriceRange(maxSliderPrice); }}
                  className="btn-reset-filters"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="products-grid">
                  {filtered.map(book => {
                    const bookId = book.id || book._id || book.title;
                    const isAdded = addedIds.includes(bookId);
                    return (
                      <div key={bookId} className="product-card">
                        <div className="card-top-image">
                          {book.badge && <span className="sale-ribbon">{book.badge}</span>}
                          <Link href={`/books/${encodeURIComponent(bookId)}`} className="card-top-link">
                            <img
                              src={book.image}
                              alt={book.title}
                              className="book-cover-image"
                              style={{ cursor: 'pointer' }}
                            />
                          </Link>
                        </div>

                        <div className="card-body">
                          <div className="product-pricing">
                            {book.originalPrice && (
                              <span className="original-price">{book.originalPrice}</span>
                            )}
                            <span className="sale-price">{book.salePrice}</span>
                          </div>

                          <Link href={`/books/${encodeURIComponent(bookId)}`} style={{ textDecoration: 'none' }}>
                            <h3 className="product-title" title={book.title} style={{ cursor: 'pointer' }}>
                              {book.title}
                            </h3>
                          </Link>

                          {book.hasPdf && book.isUnlocked ? (
                            <button
                              type="button"
                              onClick={() => setPreviewBook(book)}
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
                          ) : book.hasPdf ? (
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
                            onClick={() => handleAddToCart(book)}
                          >
                            {isAdded ? '✓ Added' : 'Add to Cart'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

          </div>

        </div>
      </section>

          {/* Sub-Hero Section ("Learn Law with Adv. Prashant") */}
      <section className="teacher-feature-section">
        <div className="container teacher-feature-container">
          <span className="editorial-eyebrow centered">Chambers of Adv. Prashant Jha</span>
          <h2 className="teacher-main-heading" style={{ marginTop: '14px' }}>
            Learn Law with <span className="gold-highlight">Adv. Prashant</span>
          </h2>
          <p className="teacher-description">
            At <strong>Teach Me Legal</strong>, Advocate Prashant Jha, have carefully designed a range of <strong>comprehensive law courses</strong> to help students and aspiring legal professionals build strong conceptual clarity and practical understanding.
          </p>
          <p className="teacher-description secondary">
            These courses are not just theoretical—they are enriched with real <strong>courtroom insights, practical examples, and exam-oriented guidance</strong>, making them ideal for law students, judiciary aspirants, and anyone serious about mastering law.
          </p>

          <div className="teacher-cta-buttons">
            <Link href="/courses" className="btn-view-course" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>VIEW COURSE</Link>
            <Link href="/#app-promo" className="btn-download-app" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>DOWNLOAD APP</Link>
          </div>
        </div>
      </section>

      <PdfPreviewModal
        isOpen={Boolean(previewBook)}
        onClose={() => setPreviewBook(null)}
        book={previewBook}
        onAddToCart={(item) => handleAddToCart(item)}
      />

      <Footer />
    </main>
  );
}
