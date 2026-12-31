import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { IconScales, IconArrowUpRight, IconBookOpen, IconBlog } from '../components/Icons';

export const metadata = {
  title: '404 — Legal Resource Not Found | Teach Me Legal',
  description: 'The requested legal study note, course, or article could not be found.',
};

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-main)' }}>
      <Navbar />
      <section style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '130px 24px 80px',
        background: 'var(--bg-hero)',
      }}>
        <div style={{
          maxWidth: '580px',
          width: '100%',
          textAlign: 'center',
          background: 'var(--bg-card)',
          border: '1px solid var(--accent-gold-border)',
          borderRadius: '24px',
          padding: '48px 36px',
          boxShadow: 'var(--shadow)',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            margin: '0 auto 20px',
            borderRadius: '18px',
            background: 'var(--accent-gold-light)',
            border: '1px solid var(--accent-gold-border)',
            color: 'var(--accent-gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <IconScales size={30} />
          </div>

          <span className="capsule-badge-gold" style={{ marginBottom: '16px' }}>
            Error 404 · Citation Missing
          </span>

          <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.35rem)', marginBottom: '12px', color: 'var(--text-heading)' }}>
            Legal Resource Not Found
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.98rem', lineHeight: 1.65, marginBottom: '30px' }}>
            The article, course, or study material URL you followed may have moved or been archived from chambers.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center' }}>
            <Link href="/" className="btn btn-gold">
              <span>Return Home</span>
              <span className="btn-arrow-icon">
                <IconArrowUpRight size={13} />
              </span>
            </Link>
            <Link href="/books" className="btn btn-outline-dark" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <IconBookOpen size={15} />
              <span>Books &amp; Notes</span>
            </Link>
            <Link href="/blog" className="btn btn-outline-dark" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <IconBlog size={15} />
              <span>Legal Blog</span>
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
