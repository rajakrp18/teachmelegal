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
} from '@/components/Icons';
import { useAdminFeedback } from '@/components/AdminFeedbackProvider';

export default function AdminCommentsPage() {
  const { notify, confirmAction } = useAdminFeedback();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [slugFilter, setSlugFilter] = useState('ALL');

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/comments', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setComments(data.comments || []);
        window.dispatchEvent(new Event('admin:comments-updated'));
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
    if (typeof window !== 'undefined') {
      const slugParam = new URLSearchParams(window.location.search).get('slug');
      if (slugParam) setSlugFilter(slugParam.toLowerCase());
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

  const handleDelete = async (cmt) => {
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
          <h1 className="admin-header-title">Blog Comments &amp; Moderation</h1>
          <p className="admin-header-subtitle">
            Review reader discussions across legal articles, toggle public visibility, or remove spam.
          </p>
        </div>
        <div className="admin-header-actions">
          <button type="button" onClick={fetchComments} className="admin-btn admin-btn-secondary">
            Refresh Comments
          </button>
          <Link href="/admin/blogs" className="admin-btn admin-btn-primary">
            Manage Blogs
          </Link>
        </div>
      </header>

      <main className="admin-content">
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.total}</div>
              <div className="admin-stat-label">Total Comments</div>
              <div className="admin-stat-trend">Submitted Reader Replies</div>
            </div>
            <div className="admin-stat-icon-wrap gold">
              <IconMessageCircle size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.approved}</div>
              <div className="admin-stat-label">Approved &amp; Live</div>
              <div className="admin-stat-trend">Visible Under Articles</div>
            </div>
            <div className="admin-stat-icon-wrap green">
              <IconCheckCircle size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.hidden}</div>
              <div className="admin-stat-label">Hidden Comments</div>
              <div className="admin-stat-trend">Unpublished from Frontend</div>
            </div>
            <div className="admin-stat-icon-wrap blue">
              <IconClock size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{stats.uniqueArticles}</div>
              <div className="admin-stat-label">Active Articles</div>
              <div className="admin-stat-trend">Posts With Discussion</div>
            </div>
            <div className="admin-stat-icon-wrap purple">
              <IconBlog size={22} />
            </div>
          </div>
        </div>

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
                      <td style={{ maxWidth: '240px' }}>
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
                      <td style={{ maxWidth: '340px' }}>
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
                        <button
                          type="button"
                          onClick={() => handleDelete(cmt)}
                          className="admin-icon-action delete"
                          title={`Delete comment by ${cmt.name}`}
                          aria-label={`Delete comment by ${cmt.name}`}
                        >
                          <IconBin size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  );
}
