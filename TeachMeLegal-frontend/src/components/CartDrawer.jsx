"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { IconShoppingBag, IconSparkles, IconTrash, IconShieldCheck, IconArrowUpRight, IconScales } from './Icons';
import './CartDrawer.css';

export default function CartDrawer() {
  const router = useRouter();
  const {
    cartItems,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    totalCount,
    rawSubtotal,
    notesCount,
    hasDiscount,
    discountAmount,
    finalTotal,
  } = useCart();

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isCartOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isCartOpen, setIsCartOpen]);

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    if (cartItems.length === 0) return;
    setLoading(true);
    setIsCartOpen(false);
    router.push('/checkout');
    setLoading(false);
  };

  const notesRemaining = Math.max(0, 3 - notesCount);
  const progressPct = Math.min(100, Math.round((notesCount / 3) * 100));

  return (
    <div className="cart-overlay" onClick={() => setIsCartOpen(false)}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Study Bag">
        <div className="cart-header">
          <div className="cart-header-watermark" aria-hidden="true">
            <IconScales size={78} />
          </div>
          <div>
            <span className="cart-header-eyebrow">Chambers Digital Library</span>
            <h3>
              <IconShoppingBag size={19} style={{ color: 'var(--accent-gold)' }} />
              <span>Your Study <span className="gold-highlight" style={{ fontSize: '1.12em' }}>Bag</span></span>
              {totalCount > 0 && <span className="cart-count-pill">{totalCount}</span>}
            </h3>
          </div>
          <button className="cart-close-btn" onClick={() => setIsCartOpen(false)} aria-label="Close cart">
            ✕
          </button>
        </div>

        {hasDiscount ? (
          <div className="cart-discount-banner" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IconSparkles size={16} style={{ flexShrink: 0 }} />
            <span>
              <strong>10% Scholar Bundle Unlocked!</strong> Saving ₹{discountAmount.toFixed(0)} across {notesCount} study notes.
            </span>
          </div>
        ) : notesCount > 0 ? (
          <div className="cart-progress-banner">
            <div className="cart-progress-text">
              <span>Add <strong>{notesRemaining}</strong> more study note{notesRemaining > 1 ? 's' : ''} for <strong>10% off</strong></span>
              <span>{notesCount}/3 notes</span>
            </div>
            <div className="cart-progress-track">
              <div className="cart-progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
        ) : null}

        <div className="cart-items-list">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <div className="cart-empty-icon">
                <IconShoppingBag size={30} />
              </div>
              <h4>Your study bag is empty</h4>
              <p>Explore bare act guides, question banks, and revision charts authored by Adv. Prashant Jha.</p>
              <Link
                href="/courses"
                className="btn btn-gold"
                onClick={() => setIsCartOpen(false)}
              >
                Explore Library <IconArrowUpRight size={15} />
              </Link>
            </div>
          ) : (
            cartItems.map((item, idx) => {
              const itemId = item.id || item._id || item.title || idx;
              const priceVal = typeof item.numericPrice === 'number'
                ? item.numericPrice
                : parseFloat(String(item.salePrice || item.price).replace(/[^0-9.]/g, '') || 0);
              const detailHref = item.id ? `/books/${encodeURIComponent(item.id)}` : '/courses';

              return (
                <div key={itemId} className="cart-item">
                  <Link
                    href={detailHref}
                    onClick={() => setIsCartOpen(false)}
                    className="cart-item-thumb-link"
                  >
                    <img
                      src={item.image || '/books/money-laundering-act-2002.png'}
                      alt={item.title}
                      className="cart-item-thumb"
                    />
                  </Link>

                  <div className="cart-item-info">
                    <span className="cart-item-cat">{item.category || 'Legal Material'}</span>
                    <Link
                      href={detailHref}
                      onClick={() => setIsCartOpen(false)}
                      className="cart-item-title-link"
                    >
                      <h4 className="cart-item-title">{item.title}</h4>
                    </Link>

                    <div className="cart-item-bottom">
                      <div className="cart-item-price">₹{(priceVal * item.quantity).toFixed(0)}</div>
                      <div className="cart-item-controls">
                        <div className="cart-qty-pill">
                          <button
                            type="button"
                            onClick={() => updateQuantity(itemId, -1)}
                            className="cart-qty-btn"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="cart-qty">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(itemId, 1)}
                            className="cart-qty-btn"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(itemId)}
                          className="cart-remove-btn"
                          title="Remove item"
                          aria-label={`Remove ${item.title}`}
                        >
                          <IconTrash size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-summary-line">
              <span>Publications Subtotal</span>
              <span>₹{rawSubtotal.toFixed(2)}</span>
            </div>

            {hasDiscount && (
              <div className="cart-summary-line discount">
                <span>Scholar Bundle Privilege (10% Off)</span>
                <span>−₹{discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="cart-summary-line privilege">
              <span>Library Vault Access</span>
              <span>Complimentary</span>
            </div>

            <div className="cart-summary-line total">
              <span>Total Payable</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className="btn btn-gold cart-checkout-btn"
            >
              {loading ? 'Preparing Checkout...' : (
                <>
                  <span>Proceed to Checkout</span>
                  <IconArrowUpRight size={16} />
                </>
              )}
            </button>

            <div className="cart-chambers-note">
              <IconShieldCheck size={14} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} />
              <span>Instant PDF unlock · Authored by Adv. Prashant Jha</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
