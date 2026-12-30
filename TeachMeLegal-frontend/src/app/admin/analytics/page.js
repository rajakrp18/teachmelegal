"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  IconEye, 
  IconClock, 
  IconUsers, 
  IconSearch, 
  IconBookOpen, 
  IconArrowUpRight,
  IconAnalytics 
} from '@/components/Icons';

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [popularBlogs, setPopularBlogs] = useState([]);
  const [trafficSources, setTrafficSources] = useState([]);
  const [topPages, setTopPages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const res = await fetch('/api/admin/analytics', { cache: 'no-store' });
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
          setPopularBlogs(data.popularBlogs || []);
          setTrafficSources(data.trafficSources || []);
          setTopPages(data.topPages || []);
        }
      } catch (err) {
        console.error('Failed to load analytics stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const totalTrackedViews = stats
    ? Number(stats.totalCombinedViews ?? (stats.totalViews || 0))
    : popularBlogs.reduce((acc, p) => acc + (p.views || 0), 0);

  return (
    <>
      <header className="admin-header">
        <div>
          <h1 className="admin-header-title">Analytics & Visitor Insights</h1>
          <p className="admin-header-subtitle">
            Track legal readership traffic, top case law articles, and judicial scholar engagement.
          </p>
        </div>
      </header>

      <main className="admin-content">
        {/* Top Summary Cards */}
        <div className="admin-stats-grid">
          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">
                {loading ? '...' : totalTrackedViews.toLocaleString()}
              </div>
              <div className="admin-stat-label">Verified Reads &amp; Visits</div>
              <div className="admin-stat-trend">
                {loading
                  ? 'Reading live telemetry...'
                  : `${(stats?.totalViews || 0).toLocaleString()} blog reads · ${(stats?.totalSiteVisits || 0).toLocaleString()} page hits`}
              </div>
            </div>
            <div className="admin-stat-icon-wrap gold">
              <IconEye size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{loading ? '...' : (stats?.avgDuration || '0s')}</div>
              <div className="admin-stat-label">Avg. Reading Duration</div>
              <div className="admin-stat-trend">Measured Page Dwell</div>
            </div>
            <div className="admin-stat-icon-wrap blue">
              <IconClock size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{loading ? '...' : (stats?.returningReaders || '0.0%')}</div>
              <div className="admin-stat-label">Returning Scholars</div>
              <div className="admin-stat-trend">{stats?.uniqueVisitors || 0} tracked visitors</div>
            </div>
            <div className="admin-stat-icon-wrap green">
              <IconUsers size={22} />
            </div>
          </div>

          <div className="admin-stat-card">
            <div>
              <div className="admin-stat-val">{loading ? '...' : (stats?.organicTraffic || '0.0%')}</div>
              <div className="admin-stat-label">Organic Search Share</div>
              <div className="admin-stat-trend">Actual Referrer Breakdown</div>
            </div>
            <div className="admin-stat-icon-wrap purple">
              <IconSearch size={22} />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 0.75fr', gap: '24px', alignItems: 'start' }}>
          {/* Most Read Legal Articles Table */}
          <div className="admin-card">
            <div className="admin-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 className="admin-card-title" style={{ margin: 0 }}>Most Read Legal Articles</h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--admin-text-sub)' }}>
                  Ranked by verified student and practitioner reader impressions.
                </p>
              </div>
              <span className="badge badge-exam" style={{ fontSize: '0.8rem' }}>
                {popularBlogs.length} Articles Tracked
              </span>
            </div>

            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th style={{ width: '55px', textAlign: 'center' }}>SL No.</th>
                    <th>Article Title</th>
                    <th style={{ minWidth: '110px' }}>Category</th>
                    <th style={{ minWidth: '95px' }}>Published</th>
                    <th style={{ minWidth: '100px' }}>Total Views</th>
                    <th style={{ width: '90px', textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '36px', textAlign: 'center' }}>
                        <div className="admin-loading-spinner" style={{ margin: '0 auto 10px' }} />
                        Loading readership analytics...
                      </td>
                    </tr>
                  ) : popularBlogs.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ padding: '36px', textAlign: 'center', color: 'var(--admin-text-sub)' }}>
                        No published articles found.
                      </td>
                    </tr>
                  ) : (
                    popularBlogs.map((post, idx) => (
                      <tr key={post.id || idx}>
                        <td style={{ fontWeight: 800, color: 'var(--admin-gold)', textAlign: 'center' }}>
                          #{idx + 1}
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--admin-text-main)' }}>
                          <div>{post.title}</div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--admin-text-sub)', fontWeight: 400 }}>
                            /{post.slug}
                          </div>
                        </td>
                        <td>
                          <span 
                            className="badge" 
                            style={{ 
                              background: `${post.categoryColor || '#cfa856'}15`, 
                              color: post.categoryColor || 'var(--admin-gold)', 
                              border: `1px solid ${post.categoryColor || '#cfa856'}35`,
                              fontSize: '0.74rem'
                            }}
                          >
                            {post.category || 'Legal Article'}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--admin-text-sub)', whiteSpace: 'nowrap' }}>
                          {post.date || 'Nov 2026'}
                        </td>
                        <td>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <IconEye size={14} style={{ color: 'var(--admin-gold)' }} />
                            <strong style={{ fontSize: '0.88rem' }}>{(post.views || 0).toLocaleString()}</strong>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <a
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn admin-btn-secondary"
                            style={{ padding: '4px 10px', fontSize: '0.76rem', display: 'inline-flex', gap: '4px' }}
                            title="Open live article on student frontend"
                          >
                            <span>Live</span>
                            <IconArrowUpRight size={12} />
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Traffic Breakdown Card */}
          <div className="admin-card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '18px', borderBottom: '1px solid var(--admin-border)', paddingBottom: '12px' }}>
              <h2 className="admin-card-title" style={{ margin: 0 }}>Traffic Sources</h2>
              <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--admin-text-sub)' }}>
                Audience acquisition channels and law university referrals.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {loading ? (
                <div style={{ padding: '24px', textAlign: 'center' }}>
                  <div className="admin-loading-spinner" style={{ margin: '0 auto 10px' }} />
                  Loading traffic channels...
                </div>
              ) : (
                trafficSources.map((item, index) => (
                  <div key={index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem', fontWeight: 600, marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color, display: 'inline-block' }} />
                        <span>{item.name}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.76rem', color: 'var(--admin-text-sub)' }}>{item.visitors}</span>
                        <span style={{ color: item.color, fontWeight: 700 }}>{item.percentage}%</span>
                      </div>
                    </div>
                    <div style={{ height: '7px', width: '100%', background: 'var(--admin-body-bg)', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--admin-border)' }}>
                      <div 
                        style={{ 
                          height: '100%', 
                          width: `${item.percentage}%`, 
                          background: item.color, 
                          borderRadius: '4px',
                          transition: 'width 0.4s ease'
                        }} 
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--admin-border)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--admin-text-main)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Most Visited Pages
              </div>
              {topPages.length === 0 ? (
                <div style={{ fontSize: '0.8rem', color: 'var(--admin-text-sub)' }}>
                  Collecting real-time route telemetry...
                </div>
              ) : (
                topPages.map((pg) => (
                  <div key={pg.path} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                    <span style={{ fontFamily: 'monospace', color: 'var(--admin-text-main)' }}>{pg.path}</span>
                    <span className="badge badge-published">{pg.hits} hits</span>
                  </div>
                ))
              )}
            </div>

            <div style={{ marginTop: '18px', paddingTop: '14px', borderTop: '1px solid var(--admin-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--admin-text-sub)' }}>Telemetry Status:</span>
              <span className="badge badge-published" style={{ fontSize: '0.76rem' }}>
                {stats?.trackedEvents || 0} Tracked Events
              </span>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
