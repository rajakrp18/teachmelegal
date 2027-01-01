import Image from 'next/image';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  IconScales,
  IconTarget,
  IconCompass,
  IconCheck,
  IconX
} from '../../components/Icons';
import './about.css';

export const metadata = {
  title: 'About Us | Teach Me Legal',
  description: "India's Legal Learning Platform founded by practicing Advocate Prashant Jha",
};

export default function AboutPage() {
  return (
    <main className="about-page">
      <Navbar />

      {/* Editorial Navy Masthead */}
      <section className="about-hero">
        <div className="container about-hero-container">
          <span className="about-kicker">ADVOCATE-LED LEGAL EDUCATION</span>
          <h1 className="about-hero-title">
            Teaching Indian Law as Practiced in Courts
          </h1>
          <p className="about-hero-subtitle">
            Founded by practicing Supreme Court Advocate Prashant Jha to connect doctrinal law school study with real High Court and Supreme Court litigation.
          </p>
        </div>
      </section>

      {/* Founder Personal Note & Real Photo on Warm Editorial Cream */}
      <section className="about-intro-section">
        <div className="container about-intro-grid">
          <div className="about-image-col">
            <figure className="about-photo-card">
              <div className="about-photo-viewport">
                <Image
                  src="/prashant-jha.jpg"
                  alt="Advocate Prashant Jha outside the Supreme Court of India"
                  width={480}
                  height={560}
                  className="about-photo"
                  priority
                />
              </div>
              <figcaption className="about-photo-caption">
                <strong>Adv. Prashant Jha</strong>
                <span>Supreme Court of India &amp; High Court of Delhi · Founder</span>
              </figcaption>
            </figure>
          </div>

          <div className="about-text-col">
            <span className="about-section-label">FOUNDER&apos;S NOTE</span>
            <h2 className="about-heading">&ldquo;Law Should Empower, Not Intimidate&rdquo;</h2>

            <div className="founder-letter-card">
              <p className="founder-quote">
                &ldquo;When I started TeachMeLegal in 2020, my objective was simple: remove unnecessary jargon and explain Indian statutes the way advocates actually argue them before benches. Whether you are preparing for Judicial Services, university LL.B. exams, or litigation practice, you deserve structured, accurate guidance.&rdquo;
              </p>
              <div className="founder-signature-block">
                <strong>Advocate Prashant Jha</strong>
                <span>Supreme Court of India · High Court of Delhi</span>
              </div>
            </div>

            <div className="about-stats-grid">
              <div className="stat-card">
                <span className="stat-number">10+</span>
                <span className="stat-label">Years at the Bar</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">100,000+</span>
                <span className="stat-label">Students Taught</span>
              </div>
              <div className="stat-card">
                <span className="stat-number">95%</span>
                <span className="stat-label">Exam Success Rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The TeachMeLegal Approach: White Contrast Surface */}
      <section className="about-method-section">
        <div className="container">
          <div className="center-header">
            <span className="about-section-label">PEDAGOGY COMPARISON</span>
            <h2 className="about-heading center">How We Structure Legal Study</h2>
            <p className="section-sub-desc center">
              Moving away from passive memorization toward statute-first clarity and courtroom examples.
            </p>
          </div>

          <div className="method-comparison-grid">
            <div className="method-card traditional">
              <div className="method-badge text-muted">Conventional Textbook Study</div>
              <ul className="method-list">
                <li className="method-item">
                  <span className="method-icon-bad"><IconX size={12} /></span>
                  <span>Dense 800-page digests buried in archaic language</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-bad"><IconX size={12} /></span>
                  <span>Abstract commentary disconnected from court procedure</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-bad"><IconX size={12} /></span>
                  <span>Unstructured chapters hard to revise before semester papers</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-bad"><IconX size={12} /></span>
                  <span>Rote memorization without understanding statutory purpose</span>
                </li>
              </ul>
            </div>

            <div className="method-card teachmelegal">
              <div className="method-badge text-gold">The TeachMeLegal Method</div>
              <ul className="method-list">
                <li className="method-item">
                  <span className="method-icon-good"><IconCheck size={12} /></span>
                  <span>Section-by-section comparative revision tables and flowcharts</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-good"><IconCheck size={12} /></span>
                  <span>Supreme Court and High Court ratios linked straight to sections</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-good"><IconCheck size={12} /></span>
                  <span>Answer-writing structures built for PCS-J and university exams</span>
                </li>
                <li className="method-item">
                  <span className="method-icon-good"><IconCheck size={12} /></span>
                  <span>Practical context drawn from active chambers litigation</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Journey & Values on Cream */}
      <section className="about-story-section">
        <div className="container">
          <div className="story-wrapper">
            <div className="story-header">
              <span className="about-section-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <IconScales size={13} />
                <span>CHAMBERS MISSION &amp; STANDARDS</span>
              </span>
              <h2 className="about-heading center">Our Journey &amp; Academic Principles</h2>
            </div>

            <div className="story-content">
              <p>
                What began as a student-focused YouTube lecture channel <strong>(formerly Lawyer Prashant)</strong> has grown into a structured platform for Indian law notes, judicial exam modules, and Bare Act analysis.
              </p>
              <p>
                Every study note, question bank, and video lecture published on TeachMeLegal is written to prioritize <strong>statutory accuracy, exam utility, and clear reasoning</strong> over length.
              </p>
            </div>

            <div className="about-mv-grid">
              <div className="mv-card">
                <div className="mv-card-header">
                  <span className="mv-icon">
                    <IconTarget size={20} />
                  </span>
                  <h3 className="mv-title">Our Mission</h3>
                </div>
                <p className="mv-text">
                  Provide accessible, high-clarity Indian legal education that helps law students, judiciary aspirants, and junior advocates build lasting analytical confidence.
                </p>
              </div>

              <div className="mv-card">
                <div className="mv-card-header">
                  <span className="mv-icon">
                    <IconCompass size={20} />
                  </span>
                  <h3 className="mv-title">Our Vision</h3>
                </div>
                <p className="mv-text">
                  Set the benchmark for transparent, practitioner-written legal curriculum across Indian universities and judicial preparation tracks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Anchor CTA Banner */}
      <section className="discount-cta-banner">
        <div className="container discount-cta-inner">
          <div className="cta-content">
            <span className="cta-eyebrow">CURRICULUM CATALOG</span>
            <h2 className="cta-title">Explore Courses &amp; Statutory Notes</h2>
            <p className="cta-subtitle">Browse subject guides, solved question banks, and structured lectures prepared by Adv. Prashant Jha.</p>
          </div>
          <Link href="/courses" className="cta-action-btn">
            Browse Courses →
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
