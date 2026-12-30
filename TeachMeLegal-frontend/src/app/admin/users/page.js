"use client";

import { useEffect, useState } from 'react';
import {
  IconUsers,
  IconGraduationCap,
  IconCreditCard,
  IconShieldCheck,
  IconSearch,
  IconX,
} from '@/components/Icons';
import AdminRowActions from '@/components/AdminRowActions';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [resetLinkInfo, setResetLinkInfo] = useState(null);
  const [issuingReset, setIssuingReset] = useState(false);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch('/api/admin/users');
        const data = await res.json();
        if (data.success) {
          setUsers(data.users || []);
        }
      } catch (err) {
        console.error('Failed to load users:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.targetExam && u.targetExam.toLowerCase().includes(q)) ||
      (u.phone && u.phone.includes(q))
    );
  });

  const handleOpenUser = (u) => {
    setResetLinkInfo(null);
    setSelectedUser(u);
  };

  const handleIssueResetLink = async (userId) => {
    setIssuingReset(true);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/reset-link`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success && data.resetUrl) {
        setResetLinkInfo(data);
        try {
          await navigator.clipboard?.writeText(data.resetUrl);
        } catch {}
      }
    } catch {
      // ignore transient error
    } finally {
      setIssuingReset(false);
    }
  };

  const totalEnrollments = users.reduce((acc, u) => acc + (u.enrolledCourses?.length || 0), 0);
  const totalOrders = users.reduce((acc, u) => acc + (u.orderHistory?.length || 0), 0);

  return (
    <>
      <header className="admin-header">
        <div>
          <h1 className="admin-header-title">Enrolled Scholars &amp; User Accounts</h1>
          <p className="admin-header-subtitle">
            Inspect student profiles, target judicial exams, enrolled study notes, and transaction histories.
          </p>
        </div>
        <div className="admin-header-actions">
          <div className="admin-search-wrapper">
            <span className="search-icon"><IconSearch size={15} /></span>
            <input
              type="text"
              placeholder="Search scholars by name, email, or exam..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="admin-search-input"
              style={{ width: '320px' }}
            />
          </div>
        </div>
      </header>

      <main className="admin-content">
        {/* Quick Stats Grid */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{users.length}</div>
              <div className="admin-stat-label">Registered Scholars</div>
              <div className="admin-stat-trend">Verified Scholar Accounts</div>
            </div>
            <div className="admin-stat-icon-wrap blue">
              <IconUsers size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{totalEnrollments}</div>
              <div className="admin-stat-label">Active Course Enrollments</div>
              <div className="admin-stat-trend">Lifetime Material Access</div>
            </div>
            <div className="admin-stat-icon-wrap green">
              <IconGraduationCap size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{totalOrders}</div>
              <div className="admin-stat-label">Completed Orders</div>
              <div className="admin-stat-trend">Verified Transactions</div>
            </div>
            <div className="admin-stat-icon-wrap gold">
              <IconCreditCard size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">100%</div>
              <div className="admin-stat-label">Security Encryption (PBKDF2)</div>
              <div className="admin-stat-trend">Single-Session Protected</div>
            </div>
            <div className="admin-stat-icon-wrap purple">
              <IconShieldCheck size={22} />
            </div>
          </div>
        </div>

        {/* Scholars Table Card */}
        <div className="admin-card">
          <div className="admin-card-header">
            <h2 className="admin-card-title">Registered Scholars List ({filteredUsers.length})</h2>
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Scholar</th>
                  <th>Contact Info</th>
                  <th>Target Exam / Status</th>
                  <th>University / State</th>
                  <th>Courses</th>
                  <th>Orders</th>
                  <th style={{ textAlign: 'center', width: '132px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>Loading scholar records...</td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No scholars found matching your search.</td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: '#0d2137',
                            color: '#cfa856',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            {(u.name || u.email || 'S').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>{u.name}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>ID: {u.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{u.email}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>{u.phone || 'No phone provided'}</div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--admin-text-main)' }}>{u.targetExam || 'Judiciary Aspirant'}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>{u.profession || 'Law Student'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.88rem' }}>{u.university || 'Not specified'}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>{u.state || 'India'}</div>
                      </td>
                      <td>
                        <span className="badge badge-published" style={{ fontWeight: 700 }}>
                          {u.enrolledCourses?.length || 0} enrolled
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-exam" style={{ fontWeight: 700 }}>
                          {u.orderHistory?.length || 0} orders
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <AdminRowActions
                          onView={() => handleOpenUser(u)}
                          viewLabel="View Details"
                          showViewIcon
                          itemTitle={u.name || u.email || 'scholar'}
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

      {/* Scholar Detail Modal */}
      {selectedUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '20px'
        }}>
          <div style={{
            background: 'var(--admin-card-bg)',
            border: '1px solid var(--admin-border)',
            color: 'var(--admin-text-main)',
            borderRadius: '20px',
            maxWidth: '1160px',
            width: '94%',
            maxHeight: '92vh',
            overflowY: 'hidden',
            padding: '24px 32px',
            boxShadow: '0 25px 70px rgba(0,0,0,0.35)',
            display: 'flex',
            flexDirection: 'column',
            gap: '18px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--admin-border)', paddingBottom: '16px', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--admin-text-main)', margin: 0 }}>{selectedUser.name}</h2>
                <p style={{ color: 'var(--admin-text-sub)', fontSize: '0.82rem', margin: '3px 0 0' }}>{selectedUser.email} • Member since {selectedUser.memberSince} • ID: {selectedUser.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="admin-icon-action"
                aria-label="Close scholar profile"
                title="Close"
              >
                <IconX size={15} />
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '22px', alignItems: 'start' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '0.78rem', fontWeight: 800, color: '#c5a059', marginBottom: '8px', textTransform: 'uppercase' }}>Academic & Exam Profile</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', background: 'var(--admin-body-bg)', border: '1px solid var(--admin-border)', padding: '12px 14px', borderRadius: '10px', fontSize: '0.83rem' }}>
                    <div><strong>Phone:</strong> {selectedUser.phone || 'N/A'}</div>
                    <div><strong>Target Exam:</strong> <span style={{ color: '#c5a059', fontWeight: 700 }}>{selectedUser.targetExam || 'N/A'}</span></div>
                    <div><strong>Profession:</strong> {selectedUser.profession || 'N/A'}</div>
                    <div><strong>Year of Study:</strong> {selectedUser.yearOfStudy || 'N/A'}</div>
                    <div><strong>University:</strong> {selectedUser.university || 'N/A'}</div>
                    <div><strong>State:</strong> {selectedUser.state || 'N/A'}</div>
                  </div>
                </div>
                {selectedUser.bio && (
                  <div style={{ fontSize: '0.83rem', color: 'var(--admin-text-sub)', background: 'var(--admin-body-bg)', padding: '12px 14px', borderRadius: '10px', borderLeft: '3px solid var(--admin-gold)' }}>
                    <strong style={{ display: 'block', color: 'var(--admin-text-main)', marginBottom: '4px' }}>Scholar Bio:</strong>
                    {selectedUser.bio}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '0.78rem', fontWeight: 800, color: '#c5a059', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Enrolled Materials ({selectedUser.enrolledCourses?.length || 0})
                  </h3>
                  {(!selectedUser.enrolledCourses || selectedUser.enrolledCourses.length === 0) ? (
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>No courses or notes currently enrolled.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedUser.enrolledCourses.map((c, i) => (
                        <div key={i} style={{ border: '1px solid #e2e8f0', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.84rem' }}>{c.title}</div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{c.category} • Enrolled: {c.enrolledDate}</div>
                          </div>
                          <span className="badge" style={{ background: '#f0fdf4', color: '#15803d', fontSize: '0.72rem' }}>Active</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 style={{ fontSize: '0.78rem', fontWeight: 800, color: '#c5a059', marginBottom: '8px', textTransform: 'uppercase' }}>
                    Order History ({selectedUser.orderHistory?.length || 0})
                  </h3>
                  {(!selectedUser.orderHistory || selectedUser.orderHistory.length === 0) ? (
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', margin: 0 }}>No past purchase transactions found.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {selectedUser.orderHistory.map((o, i) => (
                        <div key={i} style={{ border: '1px solid #e2e8f0', padding: '8px 12px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#0f172a' }}>{o.id} • {o.amount}</div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{o.items} • {o.date}</div>
                          </div>
                          <span className="badge badge-published" style={{ fontSize: '0.72rem' }}>{o.status || 'PAID'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {resetLinkInfo?.resetUrl && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(207, 168, 86, 0.12)',
                border: '1px solid var(--admin-gold-border)',
                fontSize: '0.8rem',
                wordBreak: 'break-all',
              }}>
                <strong style={{ color: 'var(--admin-gold)', display: 'block', marginBottom: '4px' }}>
                  One-Time 15m Recovery Link (Copied to Clipboard):
                </strong>
                <span>{resetLinkInfo.resetUrl}</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '12px', flexWrap: 'wrap', gap: '10px' }}>
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Targeting Status: <strong style={{ color: '#10b981' }}>100% Ready</strong></span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => handleIssueResetLink(selectedUser.id)}
                  className="admin-btn admin-btn-secondary"
                  disabled={issuingReset}
                  style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                >
                  {issuingReset ? 'Issuing...' : 'Issue 15m Reset Link'}
                </button>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="admin-btn admin-btn-primary"
                  style={{ padding: '6px 18px', fontSize: '0.82rem' }}
                >
                  Close Window
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
