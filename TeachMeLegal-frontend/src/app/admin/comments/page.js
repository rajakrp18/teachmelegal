"use client";
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  IconMessageCircle,
  IconSearch,
  IconCheckCircle,
  IconClock,
  IconBlog,
  IconBin,
  IconArrowUpRight,
  IconEdit,
  IconPen,
  IconStar,
  IconX,
} from '@/components/Icons';
import { useAdminFeedback } from '@/components/AdminFeedbackProvider';

const EMPTY_CARD_FORM = {
  id: '',
  name: '',
  role: '',
  course: '',
  source: 'YouTube Video',
  rating: 5,
  content: '',
  replaceCardId: '',
};

export default function AdminCommentsPage() {
  const { notify, confirmAction } = useAdminFeedback();
  const [activeTab, setActiveTab] = useState('blogs'); // 'blogs' | 'featured'

  // Blog Reader Comments
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [slugFilter, setSlugFilter] = useState('ALL');

  // Homepage YT & Student Cards (Max 6)
  const [testimonials, setTestimonials] = useState([]);
  const [maxLimit, setMaxLimit] = useState(6);
  const [cardsLoading, setCardsLoading] = useState(true);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [cardForm, setCardForm] = useState(EMPTY_CARD_FORM);
  const [savingCard, setSavingCard] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    setCardsLoading(true);
    try {
      const [cmtRes, testRes] = await Promise.all([
        fetch('/api/admin/comments', { cache: 'no-store' }),
        fetch('/api/admin/testimonials', { cache: 'no-store' }),
      ]);
      const [cmtData, testData] = await Promise.all([cmtRes.json(), testRes.json()]);

      if (cmtData?.success) {
        setComments(cmtData.comments || []);
        window.dispatchEvent(new Event('admin:comments-updated'));
      }
      if (testData?.success) {
        setTestimonials(testData.testimonials || []);
        setMaxLimit(Number(testData.maxLimit || 6));
      }
    } catch (err) {
      console.error('Failed to load comments & testimonials:', err);
    } finally {
      setLoading(false);
      setCardsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const slugParam = params.get('slug');
      const tabParam = params.get('tab');
      if (slugParam) setSlugFilter(slugParam.toLowerCase());
      if (tabParam === 'featured') setActiveTab('featured');
    }
  }, []);

  const handleToggleStatus = async (cmt) => {
    const nextStatus = cmt.status === 'HIDDEN' ? 'APPROVED' : 'HIDDEN';
    try {
      const res = await fetch(`/api/admin/comments/${encodeURIComponent(cmt.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success && data.comment) {
        setComments((prev) => prev.map((c) => (c.id === cmt.id ? data.comment : c)));
        window.dispatchEvent(new Event('admin:comments-updated'));
        notify(`Comment marked ${nextStatus.toLowerCase()}.`, 'success');
      } else {
        notify(data.error || 'Failed to update comment status.', 'error');
      }
    } catch {
      notify('Unable to update comment status.', 'error');
    }
  };

  const handleDeleteComment = async (cmt) => {
    const ok = await confirmAction({
      title: 'Delete Reader Comment',
      message: `Permanently delete comment by "${cmt.name}"?`,
      confirmLabel: 'Delete Comment',
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/admin/comments/${encodeURIComponent(cmt.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setComments((prev) => prev.filter((c) => c.id !== cmt.id));
        window.dispatchEvent(new Event('admin:comments-updated'));
        notify(`Removed comment by ${cmt.name}.`, 'success');
      } else {
        notify(data.error || 'Failed to delete comment.', 'error');
      }
    } catch {
      notify('Error deleting comment.', 'error');
    }
  };

  const openAddCardModal = (prefill = null) => {
    const isFull = testimonials.length >= maxLimit;
    setCardForm({
      ...EMPTY_CARD_FORM,
      name: prefill?.name || '',
      role: prefill?.role || 'Blog Reader',
      course: prefill?.course || 'Indian Law',
      source: prefill?.source || 'YouTube Video',
      rating: prefill?.rating || 5,
      content: prefill?.content || '',
      replaceCardId: isFull && testimonials[testimonials.length - 1]?.id ? testimonials[testimonials.length - 1].id : '',
    });
    setCardModalOpen(true);
  };

  const openEditCardModal = (card) => {
    setCardForm({
      id: card.id,
      name: card.name || '',
      role: card.role || '',
      course: card.course || '',
      source: card.source || 'YouTube Video',
      rating: Number(card.rating) || 5,
      content: card.content || '',
      replaceCardId: '',
    });
    setCardModalOpen(true);
  };

  const handleSaveCard = async (e) => {
    e.preventDefault();
    if (!cardForm.name.trim() || !cardForm.content.trim()) return;

    setSavingCard(true);
    try {
      const payload = {
        name: cardForm.name.trim(),
        role: cardForm.role.trim() || 'Law Scholar',
        course: cardForm.course.trim() || 'Indian Law',
        source: cardForm.source,
        rating: Number(cardForm.rating) || 5,
        content: cardForm.content.trim(),
      };

      const targetId = cardForm.id || (testimonials.length >= maxLimit ? cardForm.replaceCardId : '');
      const url = targetId
        ? `/api/admin/testimonials/${encodeURIComponent(targetId)}`
        : '/api/admin/testimonials';
      const method = targetId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.testimonial) {
        notify(data.error || 'Could not save homepage testimonial card.', 'error');
        return;
      }

      if (targetId) {
        setTestimonials((prev) => prev.map((t) => (t.id === targetId ? data.testimonial : t)));
        notify(`Updated homepage card for "${data.testimonial.name}".`, 'success');
      } else {
        setTestimonials((prev) => [data.testimonial, ...prev].slice(0, maxLimit));
        notify(`Added "${data.testimonial.name}" to homepage showcase.`, 'success');
      }

      setCardModalOpen(false);
      setActiveTab('featured');
    } catch {
      notify('Network error saving card.', 'error');
    } finally {
      setSavingCard(false);
    }
  };

  const handleDeleteCard = async (card) => {
    const ok = await confirmAction({
      title: 'Remove Homepage Card',
      message: `Remove "${card.name}" from the homepage testimonial cards?`,
      confirmLabel: 'Remove Card',
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/admin/testimonials/${encodeURIComponent(card.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setTestimonials((prev) => prev.filter((t) => t.id !== card.id));
        notify(`Removed "${card.name}". Slot available (${testimonials.length - 1}/${maxLimit}).`, 'success');
      } else {
        notify(data.error || 'Failed to delete card.', 'error');
      }
    } catch {
      notify('Error removing testimonial card.', 'error');
    }
  };

  const articleOptions = useMemo(() => {
    const seen = new Map();
    for (const c of comments) {
      const key = String(c.slug || '').toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.set(key, c.postTitle || `/${key}`);
    }
    return Array.from(seen.entries());
  }, [comments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return comments.filter((c) => {
      const isHidden = c.status === 'HIDDEN';
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'APPROVED' && !isHidden) ||
        (statusFilter === 'HIDDEN' && isHidden);
      const matchesSlug =
        slugFilter === 'ALL' || String(c.slug || '').toLowerCase() === slugFilter;
      const matchesSearch =
        !q ||
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.comment || '').toLowerCase().includes(q) ||
        String(c.postTitle || '').toLowerCase().includes(q) ||
        String(c.slug || '').toLowerCase().includes(q);
      return matchesStatus && matchesSlug && matchesSearch;
    });
  }, [comments, search, statusFilter, slugFilter]);

  const stats = useMemo(() => {
    const approved = comments.filter((c) => c.status !== 'HIDDEN').length;
    const hidden = comments.filter((c) => c.status === 'HIDDEN').length;
    const uniqueArticles = new Set(comments.map((c) => String(c.slug || '').toLowerCase()).filter(Boolean)).size;
    return { total: comments.length, approved, hidden, uniqueArticles };
  }, [comments]);

  return (
    <>
      <header className="admin-header">
        <div>
          <h1 className="admin-header-title">Comments &amp; Homepage Testimonials</h1>
          <p className="admin-header-subtitle">
            Moderate blog discussions and manage up to {maxLimit} highlighted YouTube video &amp; blog scholar review cards on the homepage.
          </p>
        </div>
        <div className="admin-header-actions">
          <button type="button" onClick={fetchAll} className="admin-btn admin-btn-secondary">
            Refresh All
          </button>
          <button
            type="button"
            onClick={() => openAddCardModal()}
            className="admin-btn admin-btn-primary"
          >
            <span>+ {testimonials.length >= maxLimit ? 'Replace / Add Card (6 Max)' : 'Add YT / Student Card'}</span>
          </button>
        </div>
      </header>

      <main className="admin-content">
        {/* Top Summary Stats */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.total}</div>
              <div className="admin-stat-label">Blog Comments</div>
              <div className="admin-stat-trend">{stats.approved} Approved · {stats.hidden} Hidden</div>
            </div>
            <div className="admin-stat-icon-wrap gold">
              <IconMessageCircle size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{testimonials.length} / {maxLimit}</div>
              <div className="admin-stat-label">Homepage Cards Active</div>
              <div className="admin-stat-trend">Strict Max {maxLimit} Cards Cap</div>
            </div>
            <div className="admin-stat-icon-wrap green">
              <IconStar size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.uniqueArticles}</div>
              <div className="admin-stat-label">Articles Discussed</div>
              <div className="admin-stat-trend">Active Reader Threads</div>
            </div>
            <div className="admin-stat-icon-wrap blue">
              <IconBlog size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{Math.max(0, maxLimit - testimonials.length)}</div>
              <div className="admin-stat-label">Open Homepage Slots</div>
              <div className="admin-stat-trend">YouTube &amp; Blog Highlights</div>
            </div>
            <div className="admin-stat-icon-wrap purple">
              <IconCheckCircle size={22} />
            </div>
          </div>
        </div>

        {/* Sub-Tabs Inside Comments Section */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setActiveTab('blogs')}
            className={`admin-btn ${activeTab === 'blogs' ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
          >
            <IconMessageCircle size={15} />
            <span>Blog Comments ({comments.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('featured')}
            className={`admin-btn ${activeTab === 'featured' ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
          >
            <IconStar size={15} />
            <span>YT Video &amp; Student Cards ({testimonials.length}/{maxLimit} Max)</span>
          </button>
        </div>

        {/* TAB 1: BLOG COMMENTS */}
        {activeTab === 'blogs' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-filter-bar">
                <div className="admin-search-wrapper">
                  <span className="search-icon"><IconSearch size={16} /></span>
                  <input
                    type="text"
                    placeholder="Search commenter, email, or reply..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="admin-search-input"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="APPROVED">Approved Only</option>
                  <option value="HIDDEN">Hidden Only</option>
                </select>

                <select
                  value={slugFilter}
                  onChange={(e) => setSlugFilter(e.target.value)}
                  className="admin-select"
                >
                  <option value="ALL">All Blog Articles</option>
                  {articleOptions.map(([slug, title]) => (
                    <option key={slug} value={slug}>
                      {title.length > 42 ? `${title.slice(0, 42)}…` : title}
                    </option>
                  ))}
                </select>
              </div>

              <span style={{ fontSize: '0.88rem', color: 'var(--admin-text-sub)' }}>
                Showing {filtered.length} of {comments.length} comments
              </span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>#</th>
                    <th>Reader</th>
                    <th>Article</th>
                    <th>Comment</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                        <div className="admin-loading-spinner" style={{ margin: '0 auto 12px' }} />
                        Loading reader comments...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '44px', color: 'var(--admin-text-sub)' }}>
                        No reader comments match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((cmt, idx) => (
                      <tr key={cmt.id}>
                        <td style={{ fontWeight: 800, color: 'var(--admin-gold)' }}>#{idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>{cmt.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)', marginTop: '2px' }}>
                            {cmt.email}
                          </div>
                        </td>
                        <td style={{ maxWidth: '220px' }}>
                          <div style={{ fontWeight: 600, color: 'var(--admin-text-main)', fontSize: '0.86rem' }}>
                            {cmt.postTitle || `/${cmt.slug}`}
                          </div>
                          <Link
                            href={`/blog/${cmt.slug}#comments`}
                            target="_blank"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.75rem',
                              color: 'var(--admin-gold)',
                              textDecoration: 'none',
                              marginTop: '3px',
                            }}
                          >
                            <span>/{cmt.slug}</span>
                            <IconArrowUpRight size={11} />
                          </Link>
                        </td>
                        <td style={{ maxWidth: '300px' }}>
                          <p style={{
                            margin: 0,
                            fontSize: '0.86rem',
                            color: 'var(--admin-text-main)',
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap',
                          }}>
                            {cmt.comment}
                          </p>
                        </td>
                        <td style={{ color: 'var(--admin-text-sub)', whiteSpace: 'nowrap', fontSize: '0.84rem' }}>
                          {cmt.date || 'Recently'}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(cmt)}
                            className={`badge ${cmt.status !== 'HIDDEN' ? 'badge-published' : 'badge-draft'}`}
                            style={{ cursor: 'pointer', border: 'none' }}
                            title="Click to toggle visibility"
                          >
                            {cmt.status !== 'HIDDEN' ? '● Approved' : '○ Hidden'}
                          </button>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() =>
                                openAddCardModal({
                                  name: cmt.name,
                                  role: 'Blog Reader',
                                  course: cmt.postTitle || 'Legal Article',
                                  source: 'Blog Comment',
                                  rating: 5,
                                  content: cmt.comment,
                                })
                              }
                              className="admin-action-view-link"
                              title="Feature or replace onto Homepage Cards (max 6)"
                            >
                              Feature Card
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(cmt)}
                              className="admin-icon-action delete"
                              title={`Delete comment by ${cmt.name}`}
                              aria-label={`Delete comment by ${cmt.name}`}
                            >
                              <IconBin size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: HOMEPAGE YT & STUDENT TESTIMONIALS (MAX 6 CARDS) */}
        {activeTab === 'featured' && (
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <h2 className="admin-card-title">Homepage Testimonial Showcase ({testimonials.length} of {maxLimit} Slots Used)</h2>
                <span style={{ fontSize: '0.84rem', color: 'var(--admin-text-sub)' }}>
                  Add YouTube video comments or highlight blog comments onto the homepage student review grid (capped strictly at {maxLimit} cards).
                </span>
              </div>

              <button
                type="button"
                onClick={() => openAddCardModal()}
                className="admin-btn admin-btn-primary"
              >
                <span>+ {testimonials.length >= maxLimit ? 'Replace Slot / Add' : 'Add YT / Student Card'}</span>
              </button>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Slot</th>
                    <th>Student / Commenter</th>
                    <th>Subject / Video Topic</th>
                    <th>Source</th>
                    <th>Rating</th>
                    <th>Review Quote</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cardsLoading ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                        Loading homepage testimonial cards...
                      </td>
                    </tr>
                  ) : testimonials.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '44px', color: 'var(--admin-text-sub)' }}>
                        No homepage testimonial cards added yet. Click &ldquo;Add YT / Student Card&rdquo; above.
                      </td>
                    </tr>
                  ) : (
                    testimonials.map((card, idx) => (
                      <tr key={card.id}>
                        <td style={{ fontWeight: 800, color: 'var(--admin-gold)' }}>#{idx + 1}</td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>{card.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)', marginTop: '2px' }}>
                            {card.role}
                          </div>
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--admin-text-main)' }}>{card.course}</td>
                        <td>
                          <span className="badge badge-exam">{card.source || 'Verified Learner'}</span>
                        </td>
                        <td style={{ whiteSpace: 'nowrap', color: 'var(--admin-gold)', fontWeight: 700 }}>
                          {card.rating || 5} ★
                        </td>
                        <td style={{ maxWidth: '320px' }}>
                          <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--admin-text-main)', lineHeight: 1.5 }}>
                            &ldquo;{card.content}&rdquo;
                          </p>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div className="admin-actions-group">
                            <button
                              type="button"
                              onClick={() => openEditCardModal(card)}
                              className="admin-icon-action edit"
                              title={`Edit card for ${card.name}`}
                              aria-label={`Edit card for ${card.name}`}
                            >
                              <IconPen size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCard(card)}
                              className="admin-icon-action delete"
                              title={`Delete card for ${card.name}`}
                              aria-label={`Delete card for ${card.name}`}
                            >
                              <IconBin size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add / Update Homepage Testimonial Card Modal */}
      {cardModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setCardModalOpen(false)}>
          <div
            className="admin-preview-modal-card"
            style={{ maxWidth: '600px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Homepage Testimonial Card Editor"
          >
            <div className="admin-preview-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IconStar size={18} style={{ color: 'var(--admin-gold)' }} />
                <h2 className="admin-preview-modal-title">
                  {cardForm.id ? 'Update Homepage Card' : `Add Homepage Card (${testimonials.length}/${maxLimit} Max)`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                className="admin-icon-action"
                aria-label="Close card editor"
              >
                <IconX size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveCard} style={{ padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: '14px', overflowY: 'auto' }}>
              {!cardForm.id && testimonials.length >= maxLimit && (
                <div style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: 'rgba(207, 168, 86, 0.12)',
                  border: '1px solid rgba(207, 168, 86, 0.35)',
                  fontSize: '0.84rem',
                  color: 'var(--admin-text-main)',
                }}>
                  <div style={{ fontWeight: 700, marginBottom: '6px' }}>
                    All {maxLimit} homepage card slots are filled — choose a card slot to update/replace:
                  </div>
                  <select
                    value={cardForm.replaceCardId}
                    onChange={(e) => setCardForm({ ...cardForm, replaceCardId: e.target.value })}
                    className="admin-select"
                    style={{ width: '100%' }}
                    required
                  >
                    {testimonials.map((t, idx) => (
                      <option key={t.id} value={t.id}>
                        Slot #{idx + 1}: {t.name} ({t.course})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="admin-label">Student / Commenter Name *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={cardForm.name}
                    onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                    placeholder="e.g. Ananya Mishra"
                    required
                  />
                </div>
                <div>
                  <label className="admin-label">Credential / Batch Role</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={cardForm.role}
                    onChange={(e) => setCardForm({ ...cardForm, role: e.target.value })}
                    placeholder="e.g. Judicial Services Aspirant"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 110px', gap: '12px' }}>
                <div>
                  <label className="admin-label">Subject / Video Topic</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={cardForm.course}
                    onChange={(e) => setCardForm({ ...cardForm, course: e.target.value })}
                    placeholder="e.g. Constitutional Law"
                  />
                </div>
                <div>
                  <label className="admin-label">Source Tag</label>
                  <select
                    className="admin-select"
                    style={{ width: '100%' }}
                    value={cardForm.source}
                    onChange={(e) => setCardForm({ ...cardForm, source: e.target.value })}
                  >
                    <option value="YouTube Video">YouTube Video</option>
                    <option value="Blog Comment">Blog Comment</option>
                    <option value="Verified Learner">Verified Learner</option>
                  </select>
                </div>
                <div>
                  <label className="admin-label">Stars</label>
                  <select
                    className="admin-select"
                    style={{ width: '100%' }}
                    value={cardForm.rating}
                    onChange={(e) => setCardForm({ ...cardForm, rating: Number(e.target.value) })}
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="admin-label">Student / YouTube Comment Text *</label>
                <textarea
                  rows={4}
                  className="admin-textarea"
                  value={cardForm.content}
                  onChange={(e) => setCardForm({ ...cardForm, content: e.target.value })}
                  placeholder="Paste the YouTube comment, blog feedback, or review..."
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
                  className="admin-btn admin-btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCard}
                  className="admin-btn admin-btn-primary"
                >
                  {savingCard ? 'Saving...' : cardForm.id ? 'Update Card' : testimonials.length >= maxLimit ? 'Replace Selected Card' : 'Publish Card'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
