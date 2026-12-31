"use client";
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  IconCheckCircle,
  IconGraduationCap,
  IconBookOpen,
  IconVideo,
  IconCreditCard,
  IconArrowUpRight,
  IconEye,
  IconEyeOff,
  IconScales
} from '../../components/Icons';
import GoogleAuthButton, { getAuthErrorMessage } from '../../components/GoogleAuthButton';
import ThemeToggle from '../../components/ThemeToggle';
import '../auth.css';
import { useCart } from '../../context/CartContext';
import { useRouter } from 'next/navigation';

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: 'transparent', width: '0%' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score, label: 'Weak', color: '#ef4444', width: '30%' };
  if (score === 2) return { score, label: 'Fair', color: '#f59e0b', width: '62%' };
  return { score, label: 'Strong', color: '#10b981', width: '100%' };
}

export default function SignupPage() {
  const router = useRouter();
  const { loginUser } = useCart();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [nextUrl, setNextUrl] = useState('/account');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextParam = params.get('next') || '';
    if (nextParam.startsWith('/') && !nextParam.startsWith('//')) {
      setNextUrl(nextParam);
    }
    const authError = params.get('authError');
    if (authError) {
      setError(getAuthErrorMessage(authError));
      params.delete('authError');
      const cleaned = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${cleaned ? `?${cleaned}` : ''}`);
    }
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm) {
      setError("Passwords do not match. Please verify.");
      return;
    }

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password
        })
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to create account. Please try again.');
        return;
      }

      loginUser(data.user, data.enrolledCourses || [], data.orderHistory || [], data.session || null);
      if (nextUrl !== '/account') {
        router.push(nextUrl);
        return;
      }
      setSuccess(true);
    } catch (err) {
      console.error('Signup error:', err);
      setError('Network error. Unable to reach server.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-success-screen" style={{ gridColumn: '1 / -1' }}>
          <div className="auth-success-icon" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <IconCheckCircle size={52} style={{ color: 'var(--accent-gold)' }} />
          </div>
          <h2>Welcome to TeachMeLegal!</h2>
          <p>Your scholar account for <strong>{form.email}</strong> is ready. Start exploring courses and comprehensive judicial notes.</p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', marginTop: '24px' }}>
            <Link href="/account" className="auth-submit-btn" style={{ padding: '12px 24px' }}>
              Go to My Account →
            </Link>
            <Link href="/courses" className="auth-submit-btn" style={{ padding: '12px 24px', background: 'transparent', border: '1px solid var(--accent-gold)', color: 'var(--accent-gold)' }}>
              Explore Courses
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const loginHref = nextUrl !== '/account' ? `/login?next=${encodeURIComponent(nextUrl)}` : '/login';
  const strength = getPasswordStrength(form.password);

  return (
    <div className="auth-viewport">
      <div className="auth-topbar">
        <Link href="/" className="auth-back-link">
          ← Back to TeachMeLegal
        </Link>
        <div className="auth-topbar-right">
          <ThemeToggle />
        </div>
      </div>

      <div className="auth-page">
        <div className="auth-left">
          <div className="auth-left-pattern" />
          <div className="auth-left-content">
            <Link href="/" className="auth-logo">
              <Image
                src="/logo.png"
                alt="Teach Me Legal"
                width={44}
                height={44}
                style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '10px', flexShrink: 0 }}
                priority
              />
              <span>Teach Me <b>Legal</b></span>
            </Link>

            <span className="auth-eyebrow-pill">
              <IconScales size={12} /> Free Scholar Registration
            </span>

            <h2 className="auth-left-title">Start Your Legal Education Journey Today</h2>
            <p className="auth-left-sub">Build conceptual clarity across Indian statutes, case law, and judiciary prep.</p>

            <div className="auth-benefits">
              <div className="auth-benefit">
                <IconGraduationCap size={17} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> Courses by a Supreme Court Advocate
              </div>
              <div className="auth-benefit">
                <IconBookOpen size={17} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> 50+ books &amp; revision charts available
              </div>
              <div className="auth-benefit">
                <IconVideo size={17} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> Free YouTube lecture access &amp; briefs
              </div>
              <div className="auth-benefit">
                <IconCreditCard size={17} style={{ color: 'var(--accent-gold)', flexShrink: 0 }} /> Instant PDF access in your library
              </div>
            </div>
          </div>

          <div className="auth-stat-strip">
            <div className="auth-mini-stat">
              <strong>10% Off</strong>
              <span>3+ Notes Bundle</span>
            </div>
            <div className="auth-mini-stat">
              <strong>Instant</strong>
              <span>PDF Unlock</span>
            </div>
            <div className="auth-mini-stat">
              <strong>PCS-J</strong>
              <span>Exam Ready</span>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-box">
            <div className="auth-mode-tabs">
              <Link href={loginHref} className="auth-mode-tab">
                Sign In
              </Link>
              <Link href="/signup" className="auth-mode-tab active">
                Create Account
              </Link>
            </div>

            <h1 className="auth-title">Create an Account</h1>
            <p className="auth-subtitle">Join India&apos;s premier legal education platform</p>

            {error && <div className="auth-error">{error}</div>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field-row">
                <div className="auth-field">
                  <label className="auth-label">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="auth-input"
                    required
                  />
                </div>

                <div className="auth-field">
                  <label className="auth-label">Phone (Optional)</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="auth-input"
                  />
                </div>
              </div>

              <div className="auth-field">
                <label className="auth-label">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className="auth-input"
                  required
                />
              </div>

              <div className="auth-field-row">
                <div className="auth-field">
                  <label className="auth-label">Password</label>
                  <div className="auth-password-wrapper">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Min 6 characters"
                      className="auth-input auth-password-input"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="auth-field">
                  <label className="auth-label">Confirm Password</label>
                  <div className="auth-password-wrapper">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      name="confirm"
                      value={form.confirm}
                      onChange={handleChange}
                      placeholder="Re-enter password"
                      className="auth-input auth-password-input"
                      required
                    />
                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                      title={showConfirm ? 'Hide password' : 'Show password'}
                    >
                      {showConfirm ? <IconEyeOff size={18} /> : <IconEye size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {form.password && (
                <div className="auth-strength-row">
                  <div className="auth-strength-track">
                    <div
                      className="auth-strength-fill"
                      style={{ width: strength.width, backgroundColor: strength.color }}
                    />
                  </div>
                  <span className="auth-strength-label" style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}

              <p className="auth-terms">
                By signing up, you agree to our <Link href="/privacy">Privacy Policy</Link> and <Link href="/refund">Refund Policy</Link>.
              </p>

              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <span className="auth-spinner" /> : (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    Create Account <IconArrowUpRight size={15} />
                  </span>
                )}
              </button>
            </form>

            <div className="auth-divider"><span>or continue with</span></div>

            <div className="auth-social-btns">
              <GoogleAuthButton from="/signup" next={nextUrl} label="Continue with Google" />
            </div>

            <p className="auth-switch">
              Already have an account? <Link href={loginHref}>Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
