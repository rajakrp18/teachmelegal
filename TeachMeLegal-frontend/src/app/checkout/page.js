"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ChambersDeskNote from '../../components/ChambersDeskNote';
import { useCart } from '../../context/CartContext';
import confetti from 'canvas-confetti';
import { IconLock, IconShieldCheck, IconCheckCircle } from '../../components/Icons';
import './checkout.css';

export default function CheckoutPage() {
  const router = useRouter();
  const { 
    cartItems, 
    rawSubtotal, 
    hasDiscount, 
    discountAmount, 
    finalTotal, 
    user,
    authLoaded,
    addOrderAndEnroll
  } = useCart();

  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        phone: user.phone || prev.phone
      }));
    }
  }, [user]);

  // Redirect to books store if cart is empty
  useEffect(() => {
    if (mounted && cartItems.length === 0 && !loading) {
      router.push('/books');
    }
  }, [mounted, cartItems, router, loading]);

  const handleInputChange = (e) => {
    setPaymentError('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!user?.email) {
      setPaymentError('Please sign in or create a free scholar account before paying.');
      return;
    }
    setPaymentError('');
    setLoading(true);

    try {
      // 1. Create order on server
      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalTotal,
          items: cartItems.map((i) => ({ id: i.id || i._id, title: i.title, quantity: i.quantity || 1 })),
          currency: 'INR',
          email: formData.email
        })
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success) {
        setPaymentError(orderData.error || "Failed to initialize order. Please try again.");
        setLoading(false);
        return;
      }

      const orderId = orderData.order_id || orderData.order?.id;
      const orderQuoteToken = orderData.orderQuoteToken || null;
      const orderAmount = orderData.amount || orderData.order?.amount;
      const orderCurrency = orderData.currency || orderData.order?.currency || 'INR';

      // Check if environment has real live/test Razorpay key (runtime from server or baked env)
      const razorpayKey = orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      const hasLiveKey = Boolean(razorpayKey && razorpayKey !== 'dummy_key_id' && razorpayKey.startsWith('rzp_'));

      // If in sandbox mode without Razorpay keys, execute server-side simulation verification
      if (!hasLiveKey || orderData.isSimulation) {
        const verifyRes = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: orderId,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            razorpay_signature: 'simulation_verified',
            email: formData.email,
            items: cartItems,
            amount: finalTotal,
            orderQuoteToken,
          })
        });

        const verifyData = await verifyRes.json();

        if (verifyRes.ok && verifyData.success) {
          addOrderAndEnroll(verifyData.order, verifyData.enrolledItems?.length ? verifyData.enrolledItems : cartItems);
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
          router.push('/account');
          return;
        } else {
          setPaymentError(verifyData.error || 'Payment verification failed. Please try again.');
          setLoading(false);
          return;
        }
      }

      // Live Razorpay Gateway Flow
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        setPaymentError("Razorpay checkout failed to load. Please check your internet connection and retry.");
        setLoading(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: orderAmount,
        currency: orderCurrency,
        name: "Teach Me Legal",
        description: `Enrollment in ${cartItems.length} Legal Course/Notes`,
        order_id: orderId,
        handler: async function (response) {
          let verified = false;
          try {
            // Server-side HMAC-SHA256 signature verification
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                email: formData.email,
                items: cartItems,
                amount: finalTotal,
                orderQuoteToken,
              })
            });

            const verifyData = await verifyRes.json();

            if (verifyRes.ok && verifyData.success) {
              verified = true;
              addOrderAndEnroll(verifyData.order, verifyData.enrolledItems?.length ? verifyData.enrolledItems : cartItems);
              confetti({ particleCount: 160, spread: 80, origin: { y: 0.6 } });
              router.push('/account');
            } else {
              setPaymentError(verifyData.error || "Payment verification failed. Please contact TeachMeLegal support.");
            }
          } catch (verErr) {
            console.error('Verification error:', verErr);
            setPaymentError("Error during payment verification: " + verErr.message);
          } finally {
            if (!verified) setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setPaymentError('Payment window was closed before completion. You can retry whenever ready.');
            setLoading(false);
          }
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: "#cfa856"
        }
      };

      const paymentObject = new window.Razorpay(options);

      paymentObject.on('payment.failed', function (response) {
        const desc = response?.error?.description || response?.error?.reason || 'Transaction declined.';
        setPaymentError('Payment Failed: ' + desc);
        setLoading(false);
      });

      paymentObject.open();
    } catch (err) {
      console.error('Checkout error:', err);
      setPaymentError('Checkout error: ' + err.message);
      setLoading(false);
    }
  };

  if (!mounted || cartItems.length === 0) return null;

  return (
    <main className="checkout-page-wrapper">
      <Navbar />

      <section className="checkout-hero">
        <div className="checkout-hero-inner">
          <span className="editorial-eyebrow centered">Chambers Enrollment · Final Step</span>
          <h1 className="checkout-hero-title">
            Complete Your <span className="gold-highlight">Enrollment</span>
          </h1>
          <p className="checkout-hero-sub">
            Instant lifetime access to Advocate Prashant Jha&apos;s verified PDF study guides, case-law briefs, and courses right after checkout.
          </p>
        </div>
      </section>

      <div className="checkout-page">
        <div className="checkout-container">

          {/* Billing Details */}
          <div className="checkout-section">
            <span className="checkout-step-label">Step 01 · Scholar Details</span>
            <h2 className="checkout-title">Billing &amp; Account Information</h2>
            <p className="checkout-section-desc">
              Your purchased judicial notes and handbook PDFs unlock directly inside your signed-in scholar library.
            </p>

            {authLoaded && !user && (
              <div
                role="region"
                aria-label="Scholar Sign In Required"
                style={{
                  marginBottom: '20px',
                  padding: '18px 20px',
                  borderRadius: '14px',
                  background: 'rgba(207, 168, 86, 0.09)',
                  border: '1px solid rgba(207, 168, 86, 0.35)',
                }}
              >
                <div style={{ fontWeight: 800, color: 'var(--text-heading)', marginBottom: '6px', fontSize: '0.98rem' }}>
                  Scholar Account Required Before Payment
                </div>
                <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-body)', lineHeight: 1.5 }}>
                  Sign in or create a free account so your unlocked course PDFs and notes are saved permanently in your Library.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  <Link href="/login?next=/checkout" className="btn btn-gold btn-sm">
                    <span>Sign In to Continue</span>
                  </Link>
                  <Link href="/signup?next=/checkout" className="btn btn-outline-dark btn-sm">
                    <span>Create Free Account</span>
                  </Link>
                </div>
              </div>
            )}

            <form onSubmit={handlePayment} className="checkout-form" id="checkout-form">
              <div className="form-group">
                <label>Full Name <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  placeholder="Advocate / Scholar Name"
                />
              </div>

              <div className="form-group">
                <label>Email Address <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  readOnly={Boolean(user?.email)}
                  required
                  placeholder="scholar@example.com"
                />
              </div>

              <div className="form-group">
                <label>Phone Number <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  required
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="form-group">
                <label>City &amp; State / Jurisdiction <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  placeholder="e.g. New Delhi, Delhi NCR"
                />
              </div>
            </form>

            <div className="checkout-desk-note-wrap">
              <ChambersDeskNote />
            </div>
          </div>

          {/* Order Summary */}
          <div className="checkout-section">
            <span className="checkout-step-label">Step 02 · Summary</span>
            <h2 className="checkout-title">Order Summary</h2>

            <div className="order-items">
              {cartItems.map((item, index) => {
                const unitPrice = typeof item.numericPrice === 'number'
                  ? item.numericPrice
                  : parseFloat(String(item.salePrice || item.price).replace(/[^0-9.]/g, '') || 0);
                return (
                  <div key={item.id || index} className="summary-item">
                    <img
                      src={item.image || '/books/money-laundering-act-2002.png'}
                      alt={item.title}
                      className="summary-thumb"
                    />
                    <div className="summary-item-info">
                      <div className="summary-title">{item.title}</div>
                      <div className="summary-meta">{item.category || 'Study Material'} · Qty {item.quantity}</div>
                    </div>
                    <div className="summary-price">
                      ₹{(unitPrice * item.quantity).toFixed(0)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="summary-totals">
              <div className="total-row">
                <span>Subtotal</span>
                <span>₹{rawSubtotal.toFixed(2)}</span>
              </div>

              {hasDiscount && (
                <div className="total-row" style={{ color: '#10b981', fontWeight: 700 }}>
                  <span>10% Scholar Bundle Discount</span>
                  <span>−₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="total-row grand-total">
                <span>Total Amount</span>
                <span>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {paymentError && (
              <div className="checkout-error-banner" role="alert">
                {paymentError}
              </div>
            )}

            <button
              type="submit"
              form="checkout-form"
              className="btn-pay-now"
              disabled={loading || !authLoaded || !user}
            >
              {!authLoaded ? 'Checking Scholar Session...' : !user ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  Sign In Required to Pay <IconLock size={16} />
                </span>
              ) : loading ? 'Securing Access...' : (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  Proceed to Secure Payment · ₹{finalTotal.toFixed(0)} <IconLock size={16} />
                </span>
              )}
            </button>

            <div className="checkout-trust-row">
              <IconShieldCheck size={16} style={{ color: 'var(--accent-gold)' }} />
              <span>256-bit SSL Encrypted &amp; Razorpay Verified</span>
            </div>
            <div className="checkout-policy-links">
              By completing checkout, you agree to our <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund">Refund Policy</Link>.
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
}
