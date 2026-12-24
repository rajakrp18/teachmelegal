import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';
import {
  IconScales,
  IconClock,
  IconMail,
  IconPhone,
  IconMapPin,
  IconArrowUpRight,
} from './Icons';
import './LegalDocumentPage.css';

/**
 * Shared layout component for Teach Me Legal policy & compliance pages
 * (Privacy Policy, Refund & Cancellation Policy) matching site chrome and tokens.
 */
export default function LegalDocumentPage({
  badge,
  title,
  accentTitle,
  subtitle,
  lastUpdated,
  highlights = [],
  sections = [],
  crossLink,
}) {
  return (
    <main className="legal-doc-page">
      <Navbar />

      <section className="legal-doc-hero">
        <div className="legal-doc-hero-inner">
          <span className="capsule-badge-gold">
            <IconScales size={14} /> {badge}
          </span>
          <h1 className="legal-doc-title">
            {title} <span className="legal-doc-title-accent">{accentTitle}</span>
          </h1>
          <p className="legal-doc-subtitle">{subtitle}</p>
          <div className="legal-doc-meta-row">
            <span className="legal-doc-meta-item">
              <IconClock size={14} />
              Last Updated: <strong>{lastUpdated}</strong>
            </span>
            <span className="legal-doc-meta-sep" aria-hidden="true">|</span>
            <span className="legal-doc-meta-item">
              Applies to: <strong>Teach Me Legal Platform</strong>
            </span>
          </div>
        </div>
      </section>

      {highlights.length > 0 && (
        <section className="legal-highlights-section">
          <div className="container">
            <div className="legal-highlights-grid">
              {highlights.map((item) => (
                <div className="legal-highlight-card" key={item.label}>
                  <span className="legal-highlight-label">{item.label}</span>
                  <h2 className="legal-highlight-title">{item.title}</h2>
                  <p className="legal-highlight-desc">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="legal-body-section">
        <div className="container">
          <div className="legal-layout-grid">
            <aside className="legal-sidebar" aria-label="Document navigation and support">
              <div className="legal-toc-card">
                <h2 className="legal-sidebar-heading">On This Page</h2>
                <ul className="legal-toc-list">
                  {sections.map((section) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`} className="legal-toc-link">
                        <span className="legal-toc-num">{section.number}</span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="legal-contact-card">
                <h2 className="legal-sidebar-heading">Grievance & Support</h2>
                <p className="legal-contact-text">
                  Questions about your account, data privacy, or an order transaction? Reach our team directly.
                </p>
                <div className="legal-contact-links">
                  <a href="mailto:info@teachmelegal.com" className="legal-contact-item">
                    <span className="legal-contact-icon"><IconMail size={15} /></span>
                    <span>info@teachmelegal.com</span>
                  </a>
                  <a href="tel:+919472568264" className="legal-contact-item">
                    <span className="legal-contact-icon"><IconPhone size={15} /></span>
                    <span>+91 94725 68264</span>
                  </a>
                  <div className="legal-contact-item">
                    <span className="legal-contact-icon"><IconMapPin size={15} /></span>
                    <span>Dwarka, Delhi - 110059</span>
                  </div>
                </div>
                <Link href="/contact" className="btn btn-gold" style={{ width: '100%', justifyContent: 'center' }}>
                  Contact Chambers <IconArrowUpRight size={15} />
                </Link>
              </div>
            </aside>

            <div className="legal-articles-stack">
              {sections.map((section) => (
                <article className="legal-article-card" id={section.id} key={section.id}>
                  <header className="legal-article-header">
                    <span className="legal-article-num">{section.number}</span>
                    <h2 className="legal-article-title">{section.title}</h2>
                  </header>
                  <div className="legal-article-body">
                    {section.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="legal-bullets">
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx}>
                            {bullet.lead && <strong>{bullet.lead}: </strong>}
                            {bullet.text}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              ))}

              {crossLink && (
                <div className="legal-cross-banner">
                  <div>
                    <span className="legal-cross-eyebrow">{crossLink.eyebrow}</span>
                    <h2 className="legal-cross-title">{crossLink.title}</h2>
                    <p className="legal-cross-desc">{crossLink.description}</p>
                  </div>
                  <Link href={crossLink.href} className="btn btn-gold">
                    {crossLink.cta} <IconArrowUpRight size={16} />
                  </Link>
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
