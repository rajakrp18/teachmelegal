import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { IconScales, IconBookOpen, IconBlog } from '../components/Icons';

export const metadata = {
  title: '404 — Legal Resource Not Found | Teach Me Legal',
  description: 'The requested legal study note, course, or article could not be found.',
};

export default function NotFound() {
  return (
    <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--ed-bg-page)', color: 'var(--ed-ink)' }}>
      <Navbar />
      <section style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '130px 24px 80px',
      }}>
        <div style={{
          maxWidth: '560px',
          width: '100%',
          textAlign: 'center',
          background: 'var(--ed-bg-surface)',
          border: '1px solid var(--ed-border)',
          borderRadius: '12px',
          padding: '44px 34px',
        }}>
          <div style={{
            width: '52px',
            height: '52px',
            margin: '0 auto 18px',
            borderRadius: '10px',
            background: 'var(--ed-gold-soft)',
            border: '1px solid var(--ed-gold-border)',
            color: 'var(--ed-gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <IconScales size={24} />
          </div>

          <div style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'var(--ed-gold)',
            marginBottom: '10px',
          }}>
            Error 404 · Citation Missing
          </div>

          <h1 style={{ fontSize: 'clamp(1.7rem, 3.2vw, 2.25rem)', marginBottom: '12px', color: 'var(--ed-ink)', lineHeight: 1.15 }}>
            Legal Resource Not Found
          </h1>

          <p style={{ color: 'var(--ed-ink-muted)', fontSize: '0.96rem', lineHeight: 1.65, marginBottom: '28px' }}>
            The article, course, or study material URL you followed may have moved or been archived from chambers.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            <Link href="/" style={{
              padding: '11px 20px',
              borderRadius: '8px',
              background: 'var(--ed-btn-bg)',
              color: 'var(--ed-btn-ink)',
              fontSize: '0.88rem',
              fontWeight: 700,
              textDecoration: 'none',
            }}>
              Return Home →
            </Link>
            <Link href="/books" style={{
              padding: '11px 18px',
              borderRadius: '8px',
              background: 'var(--ed-bg-page)',
              border: '1px solid var(--ed-border-input)',
              color: 'var(--ed-ink)',
              fontSize: '0.88rem',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}>
              <IconBookOpen size={15} />
              <span>Books &amp; Notes</span>
            </Link>
            <Link href="/blog" style={{
              padding: '11px 18px',
              borderRadius: '8px',
              background: 'var(--ed-bg-page)',
              border: '1px solid var(--ed-border-input)',
              color: 'var(--ed-ink)',
              fontSize: '0.88rem',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
            }}>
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
