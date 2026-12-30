"use client";
import { useEffect, useMemo, useState } from 'react';
import {
  IconMail,
  IconSearch,
  IconClock,
  IconCheckCircle,
  IconMessageCircle,
  IconX,
  IconArrowUpRight,
  IconPhone,
} from '@/components/Icons';
import AdminRowActions from '@/components/AdminRowActions';
import { useAdminFeedback } from '@/components/AdminFeedbackProvider';

const STATUS_META = {
  NEW: { label: 'New', badgeClass: 'badge-exam' },
  IN_PROGRESS: { label: 'In Progress', badgeClass: 'badge-orders' },
  RESOLVED: { label: 'Resolved', badgeClass: 'badge-published' },
};

const STATUS_CYCLE = {
  NEW: 'IN_PROGRESS',
  IN_PROGRESS: 'RESOLVED',
  RESOLVED: 'NEW',
};

export default function AdminEnquiriesPage() {
  const { notify, confirmAction } = useAdminFeedback();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('NEW');
  const [saving, setSaving] = useState(false);

  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/enquiries', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setEnquiries(data.enquiries || []);
        window.dispatchEvent(new Event('admin:enquiries-updated'));
      }
    } catch (err) {
      console.error('Failed to load enquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const openInspector = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setNotesDraft(enquiry.adminNotes || '');
    setStatusDraft(enquiry.status || 'NEW');
  };

  const handleCycleStatus = async (enquiry) => {
    const nextStatus = STATUS_CYCLE[enquiry.status || 'NEW'] || 'IN_PROGRESS';
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(enquiry.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success && data.enquiry) {
        setEnquiries((prev) => prev.map((e) => (e.id === enquiry.id ? data.enquiry : e)));
        window.dispatchEvent(new Event('admin:enquiries-updated'));
        notify(`Status changed to ${data.enquiry.status.replace('_', ' ')}.`, 'success');
        if (selectedEnquiry?.id === enquiry.id) {
          setSelectedEnquiry(data.enquiry);
          setStatusDraft(data.enquiry.status);
        }
      }
    } catch (err) {
      notify('Failed to update enquiry status.', 'error');
    }
  };

  const handleSaveInspector = async (e) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(selectedEnquiry.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: statusDraft, adminNotes: notesDraft }),
      });
      const data = await res.json();
      if (data.success && data.enquiry) {
        setEnquiries((prev) => prev.map((item) => (item.id === selectedEnquiry.id ? data.enquiry : item)));
        window.dispatchEvent(new Event('admin:enquiries-updated'));
        notify('Enquiry status & chamber notes saved.', 'success');
        setSelectedEnquiry(null);
      } else {
        notify(data.error || 'Failed to update enquiry.', 'error');
      }
    } catch {
      notify('Network error updating enquiry.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, label) => {
    const ok = await confirmAction({
      title: 'Delete Enquiry',
      message: `Remove enquiry from "${label}" permanently?`,
      confirmLabel: 'Delete Enquiry',
    });
    if (!ok) return;
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setEnquiries((prev) => prev.filter((item) => item.id !== id));
        if (selectedEnquiry?.id === id) setSelectedEnquiry(null);
        window.dispatchEvent(new Event('admin:enquiries-updated'));
        notify(`Deleted enquiry from ${label}.`, 'success');
      } else {
        notify(data.error || 'Failed to delete enquiry.', 'error');
      }
    } catch {
      notify('Error deleting enquiry.', 'error');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.email || '').toLowerCase().includes(q) ||
        String(item.subject || '').toLowerCase().includes(q) ||
        String(item.message || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [enquiries, search, statusFilter]);

  const counts = useMemo(() => {
    return {
      total: enquiries.length,
      unread: enquiries.filter((e) => e.status === 'NEW').length,
      inProgress: enquiries.filter((e) => e.status === 'IN_PROGRESS').length,
      resolved: enquiries.filter((e) => e.status === 'RESOLVED').length,
    };
  }, [enquiries]);

  return (
    <>
      <header className="admin-header">
        <div>
          <h1 className="admin-header-title">Chambers Enquiries &amp; Contact Requests</h1>
          <p className="admin-header-subtitle">
            Review messages submitted through the public contact form, track follow-ups, and record chamber notes.
          </p>
        </div>
        <div className="admin-header-actions">
          <button type="button" onClick={fetchEnquiries} className="admin-btn admin-btn-secondary">
            Refresh Inbox
          </button>
        </div>
      </header>

      <main className="admin-content">
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{counts.total}</div>
              <div className="admin-stat-label">Total Enquiries</div>
              <div className="admin-stat-trend">Contact Desk Inbox</div>
            </div>
            <div className="admin-stat-icon-wrap gold">
              <IconMail size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{counts.unread}</div>
              <div className="admin-stat-label">New / Unread</div>
              <div className="admin-stat-trend">Awaiting Chamber Response</div>
            </div>
            <div className="admin-stat-icon-wrap blue">
              <IconMessageCircle size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{counts.inProgress}</div>
              <div className="admin-stat-label">In Progress</div>
              <div className="admin-stat-trend">Active Follow-Up</div>
            </div>
            <div className="admin-stat-icon-wrap purple">
              <IconClock size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{counts.resolved}</div>
              <div className="admin-stat-label">Resolved Enquiries</div>
              <div className="admin-stat-trend">Completed Correspondence</div>
            </div>
            <div className="admin-stat-icon-wrap green">
              <IconCheckCircle size={22} />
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
                  placeholder="Search by sender, email, subject, or keyword..."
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
                <option value="NEW">New Only</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>

            <span style={{ fontSize: '0.84rem', color: 'var(--admin-text-sub)' }}>
              Showing {filtered.length} of {enquiries.length} enquiries
            </span>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '58px', textAlign: 'center' }}>SL No.</th>
                  <th>Sender</th>
                  <th>Subject &amp; Message</th>
                  <th>Received</th>
                  <th>Status</th>
                  <th style={{ width: '110px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                      <div className="admin-loading-spinner" style={{ margin: '0 auto 12px' }} />
                      Loading enquiries...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '42px', color: 'var(--admin-text-sub)' }}>
                      No contact enquiries found matching your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => {
                    const meta = STATUS_META[item.status] || STATUS_META.NEW;
                    return (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 800, color: 'var(--admin-gold)', textAlign: 'center' }}>
                          #{idx + 1}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>{item.name}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>{item.email}</div>
                          {item.phone && (
                            <div style={{ fontSize: '0.74rem', color: 'var(--admin-text-sub)' }}>{item.phone}</div>
                          )}
                        </td>
                        <td style={{ maxWidth: '360px' }}>
                          <div style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>{item.subject}</div>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--admin-text-sub)',
                              marginTop: '2px',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                            }}
                          >
                            {item.message}
                          </div>
                        </td>
                        <td style={{ color: 'var(--admin-text-sub)', whiteSpace: 'nowrap', fontSize: '0.8rem' }}>
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Recently'}
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => handleCycleStatus(item)}
                            className={`badge ${meta.badgeClass}`}
                            style={{ cursor: 'pointer', border: 'none' }}
                            title="Click to cycle status (New -> In Progress -> Resolved)"
                          >
                            {meta.label}
                          </button>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <AdminRowActions
                            onView={() => openInspector(item)}
                            viewLabel=""
                            showViewIcon
                            onDelete={() => handleDelete(item.id, item.name || item.email)}
                            itemTitle={item.subject || item.name || 'enquiry'}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {selectedEnquiry && (
        <div className="admin-modal-backdrop" onClick={() => setSelectedEnquiry(null)}>
          <div
            className="admin-preview-modal-card"
            style={{ maxWidth: '680px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="admin-preview-modal-header">
              <div style={{ minWidth: 0 }}>
                <span className="badge badge-exam" style={{ marginBottom: '6px' }}>
                  {selectedEnquiry.id}
                </span>
                <h2 className="admin-preview-modal-title">{selectedEnquiry.subject}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiry(null)}
                className="admin-icon-action"
                aria-label="Close enquiry"
              >
                <IconX size={15} />
              </button>
            </div>

            <form onSubmit={handleSaveInspector} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '14px 16px',
                borderRadius: '12px',
                background: 'var(--admin-body-bg)',
                border: '1px solid var(--admin-border)',
              }}>
                <div>
                  <div style={{ fontWeight: 800, color: 'var(--admin-text-main)' }}>{selectedEnquiry.name}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--admin-text-sub)' }}>{selectedEnquiry.email}</div>
                  {selectedEnquiry.phone && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--admin-text-sub)' }}>{selectedEnquiry.phone}</div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <a
                    href={`mailto:${selectedEnquiry.email}?subject=${encodeURIComponent(`Re: ${selectedEnquiry.subject}`)}`}
                    className="admin-action-view-link"
                  >
                    <IconMail size={14} />
                    <span>Reply Email</span>
                    <IconArrowUpRight size={13} />
                  </a>
                  {selectedEnquiry.phone && (
                    <a href={`tel:${selectedEnquiry.phone}`} className="admin-action-view-link">
                      <IconPhone size={14} />
                      <span>Call</span>
                    </a>
                  )}
                </div>
              </div>

              <div style={{
                padding: '16px 18px',
                borderRadius: '12px',
                background: 'var(--admin-body-bg)',
                border: '1px solid var(--admin-border)',
                lineHeight: 1.65,
                fontSize: '0.9rem',
                color: 'var(--admin-text-main)',
                whiteSpace: 'pre-wrap',
              }}>
                {selectedEnquiry.message}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '14px', alignItems: 'start' }}>
                <div>
                  <label className="admin-label">Enquiry Status</label>
                  <select
                    value={statusDraft}
                    onChange={(e) => setStatusDraft(e.target.value)}
                    className="admin-select"
                    style={{ width: '100%' }}
                  >
                    <option value="NEW">New / Unread</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="admin-label">Chamber Internal Notes</label>
                  <textarea
                    rows={3}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Record callback notes, advice given, or follow-up details..."
                    className="admin-textarea"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid var(--admin-border)', paddingTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedEnquiry(null)}
                  className="admin-btn admin-btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Status & Notes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
