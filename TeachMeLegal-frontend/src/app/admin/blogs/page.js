"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconSearch, IconBlog, IconCalendar, IconMessageCircle, IconX, IconBin } from '@/components/Icons';
import AdminRowActions from '@/components/AdminRowActions';
import { useAdminFeedback } from '@/components/AdminFeedbackProvider';

export default function AdminBlogsPage() {
  const { notify, confirmAction } = useAdminFeedback();
  const [blogs, setBlogs] = useState([]);
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [loading, setLoading] = useState(true);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [commentsList, setCommentsList] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);

  const API_URL = '/api/admin';

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/blogs`);
      const data = await res.json();
      if (data.success) {
        setBlogs(data.posts || []);
        setTotalCommentsCount(Number(data.totalComments || 0));
      }
    } catch (err) {
      console.error('Failed to load blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('comments') === '1') {
        setCommentsModalOpen(true);
        loadComments();
      }
    }
  }, []);

  const handleDelete = async (id, title) => {
    const ok = await confirmAction({
      title: 'Delete Blog Article',
      message: `Remove "${title}" permanently from the website?`,
      confirmLabel: 'Delete Article',
    });
    if (!ok) return;
    try {
      const res = await fetch(`${API_URL}/blogs/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setBlogs(blogs.filter(b => b.id !== id));
        notify(`Deleted "${title}".`, 'success');
      } else {
        notify(data.error || 'Failed to delete blog.', 'error');
      }
    } catch (err) {
      notify('Error deleting blog post.', 'error');
    }
  };

  const handleTogglePublish = async (post) => {
    try {
      const res = await fetch(`${API_URL}/blogs/${post.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !post.published })
      });
      const data = await res.json();
      if (data.success) {
        setBlogs(blogs.map(b => b.id === post.id ? { ...b, published: !b.published } : b));
        notify(`"${post.title}" marked as ${!post.published ? 'Published' : 'Draft'}.`, 'success');
      }
    } catch (err) {
      notify('Failed to update article status.', 'error');
    }
  };

  const loadComments = async () => {
    setCommentsLoading(true);
    try {
      const res = await fetch('/api/admin/comments', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setCommentsList(data.comments || []);
      }
    } catch {
      notify('Failed to load reader comments.', 'error');
    } finally {
      setCommentsLoading(false);
    }
  };

  const openCommentsModal = () => {
    setCommentsModalOpen(true);
    loadComments();
  };

  const handleToggleCommentStatus = async (cmt) => {
    const nextStatus = cmt.status === 'HIDDEN' ? 'APPROVED' : 'HIDDEN';
    try {
      const res = await fetch(`/api/admin/comments/${encodeURIComponent(cmt.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success && data.comment) {
        setCommentsList((prev) => prev.map((c) => (c.id === cmt.id ? data.comment : c)));
        window.dispatchEvent(new Event('admin:comments-updated'));
        notify(`Comment marked ${nextStatus.toLowerCase()}.`, 'success');
      }
    } catch {
      notify('Unable to update comment status.', 'error');
    }
  };

  const handleDeleteComment = async (cmt) => {
    const ok = await confirmAction({
      title: 'Delete Reader Comment',
      message: `Delete comment by "${cmt.name}"?`,
      confirmLabel: 'Delete Comment',
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/admin/comments/${encodeURIComponent(cmt.id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setCommentsList((prev) => prev.filter((c) => c.id !== cmt.id));
        setTotalCommentsCount((prev) => Math.max(0, prev - 1));
        window.dispatchEvent(new Event('admin:comments-updated'));
        notify('Comment removed.', 'success');
      }
    } catch {
      notify('Failed to delete comment.', 'error');
    }
  };

  const filteredBlogs = blogs.filter(post => {
    const matchesSearch = !search || 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || post.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    if (sortOrder === 'VIEWS') {
      return (b.views || 0) - (a.views || 0);
    }
    if (sortOrder === 'OLDEST') {
      return (new Date(a.date) || 0) - (new Date(b.date) || 0);
    }
    return (new Date(b.date) || 0) - (new Date(a.date) || 0);
  });

  return (
    <>
      <header className="admin-header">
        <div>
          <h1 className="admin-header-title">Blog Management</h1>
          <p className="admin-header-subtitle">
            Manage legal editorial, banking law briefs, and judicial exam articles.
          </p>
        </div>
        <div className="admin-header-actions">
          <button
            type="button"
            onClick={openCommentsModal}
            className="admin-btn admin-btn-secondary"
          >
            <IconMessageCircle size={15} />
            <span>Reader Comments ({totalCommentsCount})</span>
          </button>
          <Link href="/admin/blogs/new" className="admin-btn admin-btn-primary">
            Write New Blog
          </Link>
        </div>
      </header>

      <main className="admin-content">
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-filter-bar">
              <div className="admin-search-wrapper">
                <span className="search-icon"><IconSearch size={16} /></span>
                <input
                  type="text"
                  placeholder="Search articles by title or keyword..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="admin-search-input"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="admin-select"
              >
                <option value="ALL">All Categories</option>
                <option value="Banking Law">Banking Law</option>
                <option value="Teachmelegal">Teachmelegal</option>
                <option value="Constitutional Law">Constitutional Law</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="admin-select"
              >
                <option value="NEWEST">Date: Newest First</option>
                <option value="OLDEST">Date: Oldest First</option>
                <option value="VIEWS">Most Viewed Articles</option>
              </select>
            </div>

            <span style={{ fontSize: '0.88rem', color: 'var(--admin-text-sub)' }}>
              Showing {filteredBlogs.length} of {blogs.length} articles
            </span>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '70px' }}>SL No.</th>
                  <th>Article Title</th>
                  <th>Category</th>
                  <th>Published Date</th>
                  <th>Views</th>
                  <th>Comments</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '40px' }}>
                      <div className="admin-loading-spinner" style={{ margin: '0 auto 12px' }} />
                      Loading articles...
                    </td>
                  </tr>
                ) : filteredBlogs.length === 0 ? (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--admin-text-sub)' }}>
                      No blog posts match your current search and filters.
                    </td>
                  </tr>
                ) : (
                  filteredBlogs.map((post, idx) => (
                    <tr key={post.id}>
                      <td style={{ fontWeight: 800, color: 'var(--admin-gold)' }}>
                        #{idx + 1}
                      </td>
                      <td style={{ fontWeight: 700, color: 'var(--admin-text-main)', maxWidth: '320px' }}>
                        <div>{post.title}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)', fontWeight: 400, marginTop: '4px' }}>
                          /{post.slug}
                        </div>
                      </td>
                      <td>
                        <span className="badge" style={{ background: `${post.categoryColor || '#cfa856'}15`, color: post.categoryColor || 'var(--admin-gold)', border: '1px solid rgba(207, 168, 86, 0.25)' }}>
                          {post.category}
                        </span>
                      </td>
                      <td style={{ color: 'var(--admin-text-sub)', whiteSpace: 'nowrap' }}>
                        {post.date}
                      </td>
                      <td><strong>{post.views || 0}</strong></td>
                      <td>
                        <Link
                          href={`/admin/comments?slug=${encodeURIComponent(post.slug)}`}
                          className="badge"
                          style={{
                            background: 'rgba(207, 168, 86, 0.1)',
                            color: 'var(--admin-gold)',
                            border: '1px solid rgba(207, 168, 86, 0.25)',
                            textDecoration: 'none',
                          }}
                          title="Manage comments for this article"
                        >
                          {post.comments || 0}
                        </Link>
                      </td>
                      <td>
                        <button
                          onClick={() => handleTogglePublish(post)}
                          className={`badge ${post.published ? 'badge-published' : 'badge-draft'}`}
                          style={{ cursor: 'pointer', border: 'none' }}
                          title="Click to toggle publish status"
                        >
                          {post.published ? '● Published' : '○ Draft'}
                        </button>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <AdminRowActions
                          viewHref={`/blog/${post.slug}`}
                          viewLabel="View ↗"
                          editHref={`/admin/blogs/edit/${post.id}`}
                          onDelete={() => handleDelete(post.id, post.title)}
                          itemTitle={post.title || 'article'}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {commentsModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setCommentsModalOpen(false)}>
          <div
            className="admin-preview-modal-card"
            style={{ maxWidth: '820px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Reader Comments Moderation"
          >
            <div className="admin-preview-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IconMessageCircle size={18} style={{ color: 'var(--admin-gold)' }} />
                <h2 className="admin-preview-modal-title">Reader Comments Moderation</h2>
              </div>
              <button
                type="button"
                onClick={() => setCommentsModalOpen(false)}
                className="admin-icon-action"
                aria-label="Close moderation modal"
              >
                <IconX size={15} />
              </button>
            </div>

            <div style={{ padding: '20px 24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {commentsLoading ? (
                <div style={{ textAlign: 'center', padding: '32px' }}>Loading reader comments...</div>
              ) : commentsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '36px', color: 'var(--admin-text-sub)' }}>
                  No persisted reader comments submitted yet.
                </div>
              ) : (
                commentsList.map((cmt) => (
                  <div
                    key={cmt.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '12px',
                      background: 'var(--admin-body-bg)',
                      border: '1px solid var(--admin-border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: '14px',
                      alignItems: 'flex-start',
                    }}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <strong style={{ color: 'var(--admin-text-main)' }}>{cmt.name}</strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>{cmt.email}</span>
                        <span className="badge badge-exam" style={{ fontSize: '0.68rem' }}>/{cmt.slug}</span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--admin-text-sub)' }}>{cmt.date}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--admin-text-main)', lineHeight: 1.5 }}>
                        {cmt.comment}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <button
                        type="button"
                        onClick={() => handleToggleCommentStatus(cmt)}
                        className={`badge ${cmt.status !== 'HIDDEN' ? 'badge-published' : 'badge-draft'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                      >
                        {cmt.status !== 'HIDDEN' ? 'Approved' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(cmt)}
                        className="admin-icon-action delete"
                        title="Delete comment"
                        aria-label="Delete comment"
                      >
                        <IconBin size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
