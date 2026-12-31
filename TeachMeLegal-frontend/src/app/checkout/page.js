"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ChambersDeskNote from '../../components/ChambersDeskNote';
import GoogleAuthButton, { getAuthErrorMessage } from '../../components/GoogleAuthButton';
import { useCart } from '../../context/CartContext';
import confetti from 'canvas-confetti';
import {
  IconLock,
  IconShieldCheck,
  IconCheckCircle,
  IconCheck,
  IconScales,
  IconUser,
  IconMail,
  IconPhone,
  IconMapPin,
  IconEye,
  IconEyeOff,
  IconTrash,
  IconSparkles,
} from '../../components/Icons';
import './checkout.css';

function getInitials(name = '') {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    notesCount,
    rawSubtotal,
    hasDiscount,
    discountAmount,
    finalTotal,
    user,
    authLoaded,
    loginUser,
    logoutUser,
    updateUserProfile,
    addOrderAndEnroll,
  } = useCart();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // Inline Sign In / Create Account state (only rendered when !user)
  const [authMode, setAuthMode] = useState('login');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });

  // Optional Contact/Jurisdiction updater when already signed in (Name & Email are never re-asked)
  const [editingContact, setEditingContact] = useState(false);
  const [savingContact, setSavingContact] = useState(false);
  const [contactSavedMsg, setContactSavedMsg] = useState('');
  const [contactForm, setContactForm] = useState({
    phone: '',
    state: '',
  });

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const errCode = params.get('authError');
      if (errCode) {
        setAuthError(getAuthErrorMessage(errCode));
        params.delete('authError');
        const cleaned = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${cleaned ? `?${cleaned}` : ''}`);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      setContactForm({
        phone: user.phone || '',
        state: user.state || 'Delhi NCR',
      });
      setAuthError('');
      setPaymentError('');
    }
  }, [user]);

  useEffect(() => {
    if (mounted && cartItems.length === 0 && !loading) {
      router.push('/books');
    }
  }, [mounted, cartItems, router, loading]);

  const handleAuthInput = (e) => {
    setAuthError('');
    setAuthForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleInlineAuth = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (authMode === 'signup') {
      if (!authForm.name.trim()) {
        setAuthError('Full name is required to create your scholar account.');
        return;
      }
      if (authForm.password.length < 6) {
        setAuthError('Password must be at least 6 characters.');
        return;
      }
      if (authForm.password !== authForm.confirm) {
        setAuthError('Passwords do not match. Please verify.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        authMode === 'signup'
          ? {
              name: authForm.name.trim(),
              email: authForm.email.trim(),
              phone: authForm.phone.trim(),
              password: authForm.password,
            }
          : {
              email: authForm.email.trim(),
              password: authForm.password,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setAuthError(data.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      loginUser(data.user, data.enrolledCourses || [], data.orderHistory || [], data.session || null);
      setAuthForm({ name: '', email: '', phone: '', password: '', confirm: '' });
    } catch (err) {
      console.error('Checkout auth error:', err);
      setAuthError('Unable to reach the authentication server. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveContact = async (e) => {
    e.preventDefault();
    setSavingContact(true);
    setContactSavedMsg('');
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: contactForm.phone.trim(),
          state: contactForm.state.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.user) {
        updateUserProfile(data.user);
        setEditingContact(false);
        setContactSavedMsg('Contact details updated');
        setTimeout(() => setContactSavedMsg(''), 3000);
      }
    } catch (err) {
      console.error('Contact save error:', err);
    } finally {
      setSavingContact(false);
    }
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!user?.email) {
      setPaymentError('Complete Step 01 (Sign In or Create Account) before proceeding to payment.');
      document.getElementById('checkout-scholar-step')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setPaymentError('');
    setLoading(true);

    const activeEmail = user.email;
    const activeName = user.name || 'TeachMeLegal Scholar';
    const activePhone = contactForm.phone || user.phone || '';

    try {
      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: finalTotal,
          items: cartItems.map((i) => ({ id: i.id || i._id, title: i.title, quantity: i.quantity || 1 })),
          currency: 'INR',
          email: activeEmail,
        }),
      });

      const orderData = await orderRes.json();

      if (!orderRes.ok || !orderData.success) {
        setPaymentError(orderData.error || 'Failed to initialize order. Please try again.');
        setLoading(false);
        return;
      }

      const orderId = orderData.order_id || orderData.order?.id;
      const orderQuoteToken = orderData.orderQuoteToken || null;
      const orderAmount = orderData.amount || orderData.order?.amount;
      const orderCurrency = orderData.currency || orderData.order?.currency || 'INR';

      const razorpayKey = orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      const hasLiveKey = Boolean(razorpayKey && razorpayKey !== 'dummy_key_id' && razorpayKey.startsWith('rzp_'));

      if (!hasLiveKey || orderData.isSimulation) {
        const verifyRes = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpay_order_id: orderId,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            razorpay_signature: 'simulation_verified',
            email: activeEmail,
            items: cartItems,
            amount: finalTotal,
            orderQuoteToken,
          }),
        });

        const verifyData = await verifyRes.json();
        if (verifyRes.ok && verifyData.success) {
          addOrderAndEnroll(verifyData.order, verifyData.enrolledItems?.length ? verifyData.enrolledItems : cartItems);
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
          router.push('/account');
          return;
        }
        setPaymentError(verifyData.error || 'Payment verification failed. Please try again.');
        setLoading(false);
        return;
      }

      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        setPaymentError('Razorpay checkout failed to load. Please check your internet connection and retry.');
        setLoading(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: orderAmount,
        currency: orderCurrency,
        name: 'Teach Me Legal',
        description: `Enrollment in ${cartItems.length} Legal Course/Notes`,
        order_id: orderId,
        handler: async function (response) {
          let verified = false;
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                email: activeEmail,
                items: cartItems,
                amount: finalTotal,
                orderQuoteToken,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              verified = true;
              addOrderAndEnroll(verifyData.order, verifyData.enrolledItems?.length ? verifyData.enrolledItems : cartItems);
              confetti({ particleCount: 160, spread: 80, origin: { y: 0.6 } });
              router.push('/account');
            } else {
              setPaymentError(verifyData.error || 'Payment verification failed. Please contact TeachMeLegal support.');
            }
          } catch (verErr) {
            console.error('Verification error:', verErr);
            setPaymentError('Error during payment verification: ' + verErr.message);
          } finally {
            if (!verified) setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setPaymentError('Payment window was closed before completion. You can retry whenever ready.');
            setLoading(false);
          },
        },
        prefill: {
          name: activeName,
          email: activeEmail,
          ...(activePhone ? { contact: activePhone } : {}),
        },
        theme: {
          color: '#cfa856',
        },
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

  const isSignedIn = Boolean(authLoaded && user?.email);
  const notesRemaining = Math.max(0, 3 - notesCount);
  const bundlePct = Math.min(100, Math.round((notesCount / 3) * 100));

  return (
    <main className="checkout-page-wrapper">
      <Navbar />

      <section className="checkout-hero">
        <div className="checkout-hero-watermark" aria-hidden="true">
          <IconScales size={260} />
        </div>

        <div className="checkout-hero-inner">
          <span className="editorial-eyebrow centered">Supreme Court Chambers Edition · Enrollment</span>
          <h1 className="checkout-hero-title">
            Complete Your <span className="gold-highlight">Enrollment</span>
          </h1>
          <p className="checkout-hero-sub">
            Lifetime access to Advocate Prashant Jha&apos;s verified PDF study guides, case-law briefs, and courses unlocks straight inside your Scholar Vault.
          </p>

          <div className="checkout-stepper" aria-label="Enrollment steps">
            <span className="checkout-step-item done">
              <span className="checkout-step-num"><IconCheck size={12} /></span>
              <span>I. Study Bag</span>
            </span>
            <span className="checkout-step-rule" aria-hidden="true" />
            <span className={`checkout-step-item ${isSignedIn ? 'done' : 'active'}`}>
              <span className="checkout-step-num">{isSignedIn ? <IconCheck size={12} /> : 'II'}</span>
              <span>II. Scholar Account</span>
            </span>
            <span className="checkout-step-rule" aria-hidden="true" />
            <span className={`checkout-step-item ${isSignedIn ? 'active' : ''}`}>
              <span className="checkout-step-num">III</span>
              <span>III. Vault Payment</span>
            </span>
          </div>
        </div>
      </section>

      <div className="checkout-page">
        <div className="checkout-container">

          {/* Step 01: Exclusive Auth Gate (if signed out) OR Verified Preloaded Dossier (if signed in) */}
          <div className="checkout-scholar-card" id="checkout-scholar-step">
            {!authLoaded ? (
              <div style={{ padding: '40px 12px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Verifying your scholar session...
              </div>
            ) : isSignedIn ? (
              <>
                <div className="checkout-card-header">
                  <span className="checkout-step-label">Step 01 · Scholar Credentials Loaded</span>
                  <h2 className="checkout-title">Verified Scholar Folio</h2>
                  <p className="checkout-section-desc">
                    Your account credentials are preloaded automatically—your purchased PDFs and courses will unlock straight inside this library.
                  </p>
                </div>

                <div className="scholar-dossier">
                  <div className="scholar-dossier-head">
                    <div className="scholar-dossier-identity">
                      <div className="scholar-crest-avatar">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name || 'Scholar'} />
                        ) : (
                          getInitials(user.name)
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className="scholar-verified-pill">
                          <IconCheckCircle size={13} />
                          <span>Verified Account</span>
                        </div>
                        <h3 className="scholar-dossier-name">{user.name || 'Enrolled Scholar'}</h3>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="scholar-switch-btn"
                      onClick={() => logoutUser()}
                    >
                      Switch Account
                    </button>
                  </div>

                  <div className="scholar-dossier-grid">
                    <div className="scholar-dossier-cell">
                      <div className="scholar-cell-label">
                        <IconUser size={12} /> Full Name
                      </div>
                      <div className="scholar-cell-val">{user.name || '—'}</div>
                    </div>

                    <div className="scholar-dossier-cell">
                      <div className="scholar-cell-label">
                        <IconMail size={12} /> Registered Email
                      </div>
                      <div className="scholar-cell-val">{user.email}</div>
                    </div>

                    <div className="scholar-dossier-cell">
                      <div className="scholar-cell-label">
                        <IconPhone size={12} /> Contact Phone
                      </div>
                      <div className="scholar-cell-val">{user.phone || 'Not provided'}</div>
                    </div>

                    <div className="scholar-dossier-cell">
                      <div className="scholar-cell-label">
                        <IconMapPin size={12} /> Jurisdiction / State
                      </div>
                      <div className="scholar-cell-val">{user.state || 'Delhi NCR'}</div>
                    </div>
                  </div>

                  {editingContact && (
                    <form onSubmit={handleSaveContact} className="scholar-contact-editor">
                      <div className="checkout-field-row">
                        <div className="form-group">
                          <label htmlFor="checkout-phone">Phone Number (Receipt)</label>
                          <input
                            id="checkout-phone"
                            type="tel"
                            value={contactForm.phone}
                            onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="checkout-state">Jurisdiction / State</label>
                          <input
                            id="checkout-state"
                            type="text"
                            value={contactForm.state}
                            onChange={(e) => setContactForm((p) => ({ ...p, state: e.target.value }))}
                            placeholder="e.g. Delhi NCR"
                          />
                        </div>
                      </div>
                      <div className="scholar-contact-actions">
                        <button
                          type="button"
                          className="scholar-switch-btn"
                          onClick={() => setEditingContact(false)}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="btn btn-gold btn-sm"
                          disabled={savingContact}
                        >
                          {savingContact ? 'Saving...' : 'Save to Account'}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="scholar-dossier-foot">
                    <span>
                      {contactSavedMsg ? (
                        <strong style={{ color: '#10b981' }}>{contactSavedMsg}</strong>
                      ) : (
                        'Name and email are locked to your signed-in account.'
                      )}
                    </span>
                    {!editingContact && (
                      <button
                        type="button"
                        className="scholar-edit-toggle"
                        onClick={() => setEditingContact(true)}
                      >
                        {user.phone ? 'Edit phone / state' : '+ Add receipt phone'}
                      </button>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="checkout-card-header">
                  <span className="checkout-step-label">Step 01 · Scholar Access Required</span>
                  <h2 className="checkout-title">
                    {authMode === 'login' ? 'Sign In to Enroll' : 'Create Free Scholar Account'}
                  </h2>
                  <p className="checkout-section-desc">
                    {authMode === 'login'
                      ? 'Sign in once—your name, email, and Library vault load automatically for instant checkout.'
                      : 'Register in seconds. Once created, your credentials are fetched directly into this folio so you can pay immediately.'}
                  </p>
                </div>

                <div className="checkout-auth-gate">
                  <div className="checkout-auth-tabs" role="tablist" aria-label="Account mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'login'}
                      className={`checkout-auth-tab ${authMode === 'login' ? 'active' : ''}`}
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={authMode === 'signup'}
                      className={`checkout-auth-tab ${authMode === 'signup' ? 'active' : ''}`}
                      onClick={() => {
                        setAuthMode('signup');
                        setAuthError('');
                      }}
                    >
                      Create Account
                    </button>
                  </div>

                  {authError && (
                    <div className="checkout-error-banner" role="alert">
                      {authError}
                    </div>
                  )}

                  <form onSubmit={handleInlineAuth} className="checkout-auth-form">
                    {authMode === 'signup' && (
                      <div className="checkout-field-row">
                        <div className="form-group">
                          <label htmlFor="auth-name">Full Name *</label>
                          <input
                            id="auth-name"
                            type="text"
                            name="name"
                            value={authForm.name}
                            onChange={handleAuthInput}
                            required
                            placeholder="Advocate / Scholar Name"
                          />
                        </div>
                        <div className="form-group">
                          <label htmlFor="auth-phone">Phone Number</label>
                          <input
                            id="auth-phone"
                            type="tel"
                            name="phone"
                            value={authForm.phone}
                            onChange={handleAuthInput}
                            placeholder="+91 98765 43210"
                          />
                        </div>
                      </div>
                    )}

                    <div className="form-group">
                      <label htmlFor="auth-email">Email Address *</label>
                      <input
                        id="auth-email"
                        type="email"
                        name="email"
                        value={authForm.email}
                        onChange={handleAuthInput}
                        required
                        placeholder="scholar@example.com"
                      />
                    </div>

                    {authMode === 'login' ? (
                      <div className="form-group">
                        <label htmlFor="auth-password">
                          <span>Password *</span>
                          <Link href="/forgot-password" className="checkout-forgot-link">
                            Forgot password?
                          </Link>
                        </label>
                        <div className="checkout-password-wrap">
                          <input
                            id="auth-password"
                            type={showPass ? 'text' : 'password'}
                            name="password"
                            value={authForm.password}
                            onChange={handleAuthInput}
                            required
                            placeholder="Enter your password"
                          />
                          <button
                            type="button"
                            className="checkout-eye-btn"
                            onClick={() => setShowPass((p) => !p)}
                            aria-label={showPass ? 'Hide password' : 'Show password'}
                          >
                            {showPass ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="checkout-field-row">
                        <div className="form-group">
                          <label htmlFor="auth-password">Password *</label>
                          <div className="checkout-password-wrap">
                            <input
                              id="auth-password"
                              type={showPass ? 'text' : 'password'}
                              name="password"
                              value={authForm.password}
                              onChange={handleAuthInput}
                              required
                              minLength={6}
                              placeholder="Min 6 characters"
                            />
                            <button
                              type="button"
                              className="checkout-eye-btn"
                              onClick={() => setShowPass((p) => !p)}
                              aria-label={showPass ? 'Hide password' : 'Show password'}
                            >
                              {showPass ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                            </button>
                          </div>
                        </div>

                        <div className="form-group">
                          <label htmlFor="auth-confirm">Confirm Password *</label>
                          <div className="checkout-password-wrap">
                            <input
                              id="auth-confirm"
                              type={showConfirmPass ? 'text' : 'password'}
                              name="confirm"
                              value={authForm.confirm}
                              onChange={handleAuthInput}
                              required
                              minLength={6}
                              placeholder="Re-enter password"
                            />
                            <button
                              type="button"
                              className="checkout-eye-btn"
                              onClick={() => setShowConfirmPass((p) => !p)}
                              aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                            >
                              {showConfirmPass ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    <button type="submit" className="checkout-auth-submit" disabled={authLoading}>
                      {authLoading
                        ? authMode === 'login'
                          ? 'Signing In...'
                          : 'Creating Scholar Account...'
                        : authMode === 'login'
                          ? 'Sign In & Load Credentials'
                          : 'Create Account & Continue'}
                    </button>
                  </form>

                  <div className="checkout-or-divider">or</div>

                  <GoogleAuthButton
                    from="/checkout"
                    next="/checkout"
                    label="Continue with Google"
                  />
                </div>
              </>
            )}

            <div className="checkout-desk-note-wrap">
              <ChambersDeskNote />
            </div>
          </div>

          {/* Step 02: Royal Midnight Navy Chambers Fee Folio */}
          <div className="checkout-folio-card">
            <div className="folio-watermark" aria-hidden="true">
              <IconScales size={110} />
            </div>

            <span className="checkout-step-label">Step 02 · Chambers Fee Folio</span>
            <h2 className="checkout-title">Order Summary</h2>

            {(hasDiscount || notesCount > 0) && (
              <div className={`folio-bundle-banner ${hasDiscount ? 'unlocked' : ''}`}>
                <div className="folio-bundle-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                    <IconSparkles size={15} />
                    {hasDiscount ? (
                      <><strong>10% Scholar Bundle Unlocked!</strong> Saving ₹{discountAmount.toFixed(0)}</>
                    ) : (
                      <>Add <strong>{notesRemaining}</strong> more note{notesRemaining > 1 ? 's' : ''} for <strong>10% off</strong></>
                    )}
                  </span>
                  {!hasDiscount && <span>{notesCount}/3</span>}
                </div>
                {!hasDiscount && (
                  <div className="folio-bundle-track">
                    <div className="folio-bundle-fill" style={{ width: `${bundlePct}%` }} />
                  </div>
                )}
              </div>
            )}

            <div className="order-items">
              {cartItems.map((item, index) => {
                const itemId = item.id || item._id || item.title || index;
                const unitPrice = typeof item.numericPrice === 'number'
                  ? item.numericPrice
                  : parseFloat(String(item.salePrice || item.price).replace(/[^0-9.]/g, '') || 0);
                const detailHref = item.id ? `/books/${encodeURIComponent(item.id)}` : '/courses';

                return (
                  <div key={itemId} className="summary-item">
                    <div className="summary-thumb-wrap">
                      <img
                        src={item.image || '/books/money-laundering-act-2002.png'}
                        alt={item.title}
                        className="summary-thumb"
                      />
                    </div>
                    <div className="summary-item-info">
                      <span className="summary-cat">{item.category || 'Legal Material'}</span>
                      <Link href={detailHref} className="summary-title">
                        {item.title}
                      </Link>
                      <div className="summary-item-controls">
                        <div className="summary-qty-pill">
                          <button
                            type="button"
                            className="summary-qty-btn"
                            onClick={() => updateQuantity(itemId, -1)}
                            aria-label={`Decrease quantity of ${item.title}`}
                          >
                            −
                          </button>
                          <span className="summary-qty-val">{item.quantity}</span>
                          <button
                            type="button"
                            className="summary-qty-btn"
                            onClick={() => updateQuantity(itemId, 1)}
                            aria-label={`Increase quantity of ${item.title}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="summary-remove-btn"
                          onClick={() => removeFromCart(itemId)}
                          aria-label={`Remove ${item.title}`}
                          title="Remove from bag"
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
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
                <span>Publications Subtotal</span>
                <span>₹{rawSubtotal.toFixed(2)}</span>
              </div>

              {hasDiscount && (
                <div className="total-row discount">
                  <span>Scholar Bundle Privilege (10% Off)</span>
                  <span>−₹{discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="total-row privilege">
                <span>Digital Library Vault Access</span>
                <span>Complimentary</span>
              </div>

              <div className="total-row grand-total">
                <span>Total Payable</span>
                <span>₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {paymentError && (
              <div className="checkout-error-banner" role="alert">
                {paymentError}
              </div>
            )}

            <button
              type="button"
              onClick={handlePayment}
              className="btn-pay-now"
              disabled={loading || !authLoaded || !isSignedIn}
            >
              {!authLoaded ? (
                'Verifying Scholar Session...'
              ) : !isSignedIn ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  Sign In Required on Left to Pay <IconLock size={16} />
                </span>
              ) : loading ? (
                'Securing Chambers Access...'
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  Proceed to Secure Payment · ₹{finalTotal.toFixed(0)} <IconLock size={16} />
                </span>
              )}
            </button>

            <div className="checkout-trust-row">
              <IconShieldCheck size={16} style={{ color: '#f3d789' }} />
              <span>256-bit SSL Encrypted &amp; Razorpay Verified</span>
            </div>

            <div className="folio-payment-rails" aria-label="Accepted payment methods">
              <span className="folio-rail-chip">UPI</span>
              <span className="folio-rail-chip">Cards</span>
              <span className="folio-rail-chip">NetBanking</span>
              <span className="folio-rail-chip">Instant PDF Vault</span>
            </div>

            <div className="checkout-policy-links">
              By completing enrollment, you agree to our <Link href="/privacy">Privacy Policy</Link> and{' '}
              <Link href="/refund">Refund Policy</Link>.
            </div>
          </div>

        </div>
      </div>

      <Footer />
    </main>
  );
}
