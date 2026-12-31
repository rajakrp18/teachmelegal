"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import ChambersDeskNote from '../../../components/ChambersDeskNote';
import { useCart } from '../../../context/CartContext';
import { IconShoppingBag, IconEye } from '../../../components/Icons';
import PdfPreviewModal from '../../../components/PdfPreviewModal';
import { normalizeCatalogItem } from '../../../lib/catalogMerge';
import './book-detail.css';

export default function BookDetailPage() {
  const params = useParams();
  const rawId = params?.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const { addToCart, user } = useCart();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  // Review form state
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function loadDetail() {
      try {
        const [booksRes, reviewsRes] = await Promise.all([
          fetch('/api/books', { cache: 'no-store' }),
          fetch(`/api/books/${encodeURIComponent(id)}/reviews`, { cache: 'no-store' }),
        ]);

        const booksData = await booksRes.json().catch(() => null);
        let foundBook = booksData?.success && Array.isArray(booksData.books)
          ? booksData.books.find(b => b.id === id || b._id === id)
          : null;
        let sourceType = 'book';

        if (!foundBook) {
          const coursesRes = await fetch('/api/courses', { cache: 'no-store' }).catch(() => null);
          const coursesData = coursesRes ? await coursesRes.json().catch(() => null) : null;
          if (coursesData?.success && Array.isArray(coursesData.courses)) {
            foundBook = coursesData.courses.find(c => c.id === id || c._id === id) || null;
            if (foundBook) sourceType = 'course';
          }
        }

        const reviewsData = await reviewsRes.json().catch(() => null);
        if (!active) return;

        setBook(foundBook ? normalizeCatalogItem(foundBook, sourceType) : null);
        if (reviewsData?.success && Array.isArray(reviewsData.reviews)) {
          setReviews(reviewsData.reviews);
        }
      } catch (err) {
        console.error('Error loading book details:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDetail();
    return () => {
      active = false;
    };
  }, [id, user?.email]);

  const handleAdd = () => {
    if (!book) return;
    addToCart(book);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!comment.trim() || !id) return;
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/books/${encodeURIComponent(id)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, rating, comment })
      });
      const data = await res.json();
      if (data.success) {
        setReviews(prev => [data.review, ...prev]);
        setUserName('');
        setRating(5);
        setComment('');
      }
    } catch (error) {
      console.error('Error submitting review', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="book-detail-page">
        <Navbar />
        <div className="container loading-state"><h2>Loading study material details...</h2></div>
        <Footer />
      </main>
    );
  }

  if (!book) {
    return (
      <main className="book-detail-page">
        <Navbar />
        <div className="container not-found-state">
          <h2>Study material not found</h2>
          <p style={{ marginTop: '12px' }}>
            <Link href="/courses" style={{ color: 'var(--accent-gold)', textDecoration: 'underline' }}>
              ← Back to Courses &amp; Books
            </Link>
          </p>
        </div>
        <Footer />
      </main>
    );
  }

  const averageRating = reviews.length
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <main className="book-detail-page">
      <Navbar />

      {/* Product Detail Section */}
      <section className="product-detail-hero">
        <div className="container product-detail-grid">
          <div className="product-image-col">
            <div className="product-image-wrapper">
              <img src={book.image} alt={book.title} className="detail-image" />
            </div>
          </div>

          <div className="product-info-col">
            <span className="editorial-eyebrow" style={{ marginBottom: '12px' }}>{book.category || 'Legal Material'}</span>
            <h1 className="detail-title">{book.title}</h1>

            <div className="detail-rating-summary">
              <span className="stars">{'★'.repeat(Math.round(Number(averageRating)))}</span>
              <span className="rating-score">{averageRating}</span>
              <span className="review-count">({reviews.length} reviews)</span>
            </div>

            <div className="detail-price-box">
              {book.originalPrice && <span className="detail-original-price">{book.originalPrice}</span>}
              <span className="detail-sale-price">{book.salePrice || book.price}</span>
            </div>

            <p className="detail-description">
              {book.description || 'Structured law notes, key case laws, and exam revision material by Advocate Prashant Jha.'}
            </p>

            <div className="detail-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <button className="btn-add-to-cart-large" onClick={handleAdd}>
                <IconShoppingBag size={18} /> {added ? '✓ Added to Cart' : 'Add to Cart'}
              </button>
              {book.hasPdf && book.isUnlocked ? (
                <button
                  type="button"
                  onClick={() => setShowPdfPreview(true)}
                  style={{
                    padding: '14px 22px',
                    borderRadius: '999px',
                    border: '1px solid rgba(207, 168, 86, 0.5)',
                    background: 'rgba(207, 168, 86, 0.14)',
                    color: '#cfa856',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <IconEye size={18} />
                  <span>Open Full Material PDF</span>
                </button>
              ) : book.hasPdf ? (
                <span
                  style={{
                    padding: '12px 18px',
                    borderRadius: '999px',
                    border: '1px dashed rgba(148, 163, 184, 0.35)',
                    background: 'rgba(148, 163, 184, 0.08)',
                    color: 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.86rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  Digital PDF Included (Unlocks Upon Purchase)
                </span>
              ) : null}
            </div>

            <div style={{ marginBottom: '26px' }}>
              <ChambersDeskNote
                quote="“Prepared directly from statutory text, courtroom pleadings, and high-yield judiciary precedents.”"
              />
            </div>

            <div className="detail-meta">
              <p><strong>Author:</strong> {book.author || 'Adv. Prashant Jha'}</p>
              <p>
                <strong>Format:</strong>{' '}
                {book.hasPdf
                  ? (book.isUnlocked ? 'Digital PDF (Unlocked)' : 'Digital PDF (Unlocks Upon Purchase)')
                  : 'Digital PDF'}
              </p>
              <p><strong>Access:</strong> Lifetime</p>
            </div>
          </div>
        </div>

        <PdfPreviewModal
          isOpen={showPdfPreview}
          onClose={() => setShowPdfPreview(false)}
          book={book}
          onAddToCart={handleAdd}
        />
      </section>

      {/* Ratings & Reviews Section */}
      <section className="reviews-section-container">
        <div className="container">
          <div className="reviews-layout">

            {/* Write a review form */}
            <div className="review-form-col">
              <h2 className="reviews-heading">Write a Review</h2>
              <form onSubmit={handleSubmitReview} className="review-form">
                <div className="form-group">
                  <label>Your Rating</label>
                  <div className="rating-selector">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`star-select ${rating >= star ? 'active' : ''}`}
                        onClick={() => setRating(star)}
                      >★</span>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Your Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Your Review</label>
                  <textarea
                    placeholder="What did you think about this material?"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows="5"
                    required
                  ></textarea>
                </div>
                <button type="submit" className="btn-submit-review" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>

            {/* List of comments */}
            <div className="comments-list-col">
              <h2 className="reviews-heading">Student Reviews ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <div className="no-reviews-box">
                  <p>No reviews yet. Be the first to share your thoughts!</p>
                </div>
              ) : (
                <div className="comments-list">
                  {reviews.map((rev, index) => (
                    <div key={rev.id || index} className="comment-card">
                      <div className="comment-header">
                        <div className="comment-avatar">{(rev.userName || 'A')[0].toUpperCase()}</div>
                        <div className="comment-meta">
                          <strong className="comment-author">{rev.userName || 'Anonymous'}</strong>
                          <div className="comment-stars">{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</div>
                        </div>
                        <div className="comment-date">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="comment-body">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
