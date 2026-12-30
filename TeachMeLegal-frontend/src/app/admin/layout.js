"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  useInactivityGuard,
  DEFAULT_INACTIVITY_LIMIT_MS,
  DEFAULT_REFRESH_INTERVAL_MS,
} from '@/lib/useInactivityGuard';
import {
  IconDashboard,
  IconUsers,
  IconBlog,
  IconEdit,
  IconGraduationCap,
  IconBookOpen,
  IconAnalytics,
  IconSun,
  IconMoon,
  IconChevronDown,
  IconArrowUpRight,
  IconLogout,
  IconMail,
  IconMessageCircle
} from '@/components/Icons';
import AdminFeedbackProvider from '@/components/AdminFeedbackProvider';
import './admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState({ name: 'Adv. Prashant Jha', email: '' });
  const [adminSession, setAdminSession] = useState(null);
  const [unreadEnquiries, setUnreadEnquiries] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const profileRef = useRef(null);
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/';

  useEffect(() => {
    const savedTheme = localStorage.getItem('adminTheme');
    if (savedTheme === 'dark') setIsDark(true);

    const savedSidebar = localStorage.getItem('adminSidebar');
    if (savedSidebar === 'collapsed') setIsSidebarExpanded(false);

    if (isLoginPage) {
      return;
    }

    let active = true;
    const verifyActiveSession = async () => {
      try {
        const res = await fetch('/api/admin/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data?.authenticated) {
          localStorage.removeItem('tml_admin_last_activity');
          setAdminSession(null);
          const timeoutRedirect = data?.reason === 'inactivity_or_unauthenticated'
            ? '/admin/login?reason=timeout'
            : '/admin/login';
          router.replace(timeoutRedirect);
          router.refresh();
          return;
        }
        if (data.admin) {
          setAdminUser(data.admin);
        }
        if (data.session) {
          setAdminSession(data.session);
        }
      } catch {
        // Ignore transient offline network error
      }
    };

    verifyActiveSession();

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        verifyActiveSession();
      }
    };
    window.addEventListener('focus', verifyActiveSession);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      active = false;
      window.removeEventListener('focus', verifyActiveSession);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [pathname, router]);

  useEffect(() => {
    if (isLoginPage || !adminSession?.sid) return undefined;
    let active = true;

    const loadSidebarCounts = async () => {
      try {
        const [enqRes, cmtRes] = await Promise.all([
          fetch('/api/admin/enquiries', { cache: 'no-store' }).catch(() => null),
          fetch('/api/admin/comments', { cache: 'no-store' }).catch(() => null),
        ]);
        if (enqRes && enqRes.ok) {
          const data = await enqRes.json().catch(() => null);
          if (active && data?.success) {
            setUnreadEnquiries(Number(data.newCount || 0));
          }
        }
        if (cmtRes && cmtRes.ok) {
          const data = await cmtRes.json().catch(() => null);
          if (active && data?.success && Array.isArray(data.comments)) {
            setCommentsCount(data.comments.length);
          }
        }
      } catch {
        // Ignore transient network errors
      }
    };

    loadSidebarCounts();
    const handleRefreshEvent = () => loadSidebarCounts();
    window.addEventListener('admin:enquiries-updated', handleRefreshEvent);
    window.addEventListener('admin:comments-updated', handleRefreshEvent);
    return () => {
      active = false;
      window.removeEventListener('admin:enquiries-updated', handleRefreshEvent);
      window.removeEventListener('admin:comments-updated', handleRefreshEvent);
    };
  }, [isLoginPage, adminSession?.sid, pathname]);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [profileMenuOpen]);

  const handleTimeoutLogout = useCallback(async () => {
    setProfileMenuOpen(false);
    setAdminSession(null);
    try {
      localStorage.removeItem('tml_admin_last_activity');
    } catch {}
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST', keepalive: true });
    } catch {}
    router.replace('/admin/login?reason=timeout');
    router.refresh();
  }, [router]);

  const refreshAdminSession = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/refresh', { method: 'POST', cache: 'no-store' });
      if (res.status === 401) {
        return false;
      }
      if (!res.ok) return true;
      const data = await res.json();
      if (data?.success && data.session) {
        setAdminSession(data.session);
      }
      return true;
    } catch {
      return true;
    }
  }, []);

  useInactivityGuard({
    enabled: !isLoginPage && Boolean(adminSession?.sid),
    storageKey: 'tml_admin_last_activity',
    sessionKey: adminSession?.sid || adminUser?.email || '',
    serverLastActivityAt: adminSession?.lastActivityAt || null,
    inactivityLimitMs: adminSession?.inactivityLimitMs || DEFAULT_INACTIVITY_LIMIT_MS,
    refreshIntervalMs: DEFAULT_REFRESH_INTERVAL_MS,
    onRefresh: refreshAdminSession,
    onTimeout: handleTimeoutLogout,
  });

  if (isLoginPage) {
    return <>{children}</>;
  }

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('adminTheme', newTheme ? 'dark' : 'light');
  };

  const expandSidebar = () => {
    if (!isSidebarExpanded) {
      setIsSidebarExpanded(true);
      localStorage.setItem('adminSidebar', 'expanded');
    }
  };

  const handleMainCanvasClick = () => {
    if (isSidebarExpanded) {
      setIsSidebarExpanded(false);
      localStorage.setItem('adminSidebar', 'collapsed');
    }
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setAdminSession(null);
    try {
      localStorage.removeItem('tml_admin_last_activity');
    } catch {}
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } catch (e) {}
    router.push('/admin/login?reason=signed_out');
    router.refresh();
  };

  const navItems = [
    { label: 'Dashboard Overview', href: '/admin', icon: <IconDashboard size={19} /> },
    { label: 'Users & Scholars', href: '/admin/users', icon: <IconUsers size={19} /> },
    { label: 'Manage Blogs', href: '/admin/blogs', icon: <IconBlog size={19} /> },
    { label: 'Write New Blog', href: '/admin/blogs/new', icon: <IconEdit size={19} /> },
    { label: 'Blog Comments', href: '/admin/comments', icon: <IconMessageCircle size={19} />, badge: commentsCount },
    { label: 'Manage Courses', href: '/admin/courses', icon: <IconGraduationCap size={19} /> },
    { label: 'Manage Books & Notes', href: '/admin/books', icon: <IconBookOpen size={19} /> },
    { label: 'Enquiries', href: '/admin/enquiries', icon: <IconMail size={19} />, badge: unreadEnquiries },
    { label: 'Analytics & Traffic', href: '/admin/analytics', icon: <IconAnalytics size={19} /> }
  ];

  const initials = (adminUser?.name || 'PJ')
    .replace(/^Adv\.?\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || '')
    .join('') || 'PJ';

  return (
    <div
      className={`admin-layout ${isSidebarExpanded ? '' : 'sidebar-collapsed'}`}
      data-theme={isDark ? 'dark' : 'light'}
    >
      {/* Sidebar Navigation (auto-collapses on outside click, expands on sidebar click) */}
      <aside
        className="admin-sidebar"
        onClick={() => {
          if (!isSidebarExpanded) expandSidebar();
        }}
      >
        <div
          className="admin-brand-wrapper"
          title={!isSidebarExpanded ? 'Click to expand sidebar' : ''}
          style={{ cursor: !isSidebarExpanded ? 'pointer' : 'default' }}
        >
          <Link
            href="/admin"
            className="admin-brand"
            onClick={(e) => {
              if (!isSidebarExpanded) {
                e.preventDefault();
                expandSidebar();
              }
            }}
          >
            {isSidebarExpanded ? (
              <>
                <img src="/logo.png" alt="Teach Me Legal Logo" className="admin-brand-img" />
                <div className="admin-brand-title">Teach<span>Me</span>Legal</div>
              </>
            ) : (
              <img src="/logo.png" alt="Teach Me Legal" className="admin-brand-img-collapsed" />
            )}
          </Link>
        </div>

        <nav className="admin-nav">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
                title={!isSidebarExpanded ? item.label : ''}
              >
                <span className="admin-nav-icon">{item.icon}</span>
                {isSidebarExpanded && (
                  <>
                    <span className="admin-nav-label">{item.label}</span>
                    {Number(item.badge) > 0 && (
                      <span className="admin-nav-badge">{item.badge}</span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer" ref={profileRef}>
          <div className="admin-profile-wrapper">
            {profileMenuOpen && (
              <div className="admin-profile-popover" role="menu">
                <Link
                  href="/"
                  className="admin-profile-menu-item"
                  onClick={() => setProfileMenuOpen(false)}
                >
                  <IconArrowUpRight size={17} />
                  <span>View Live Website</span>
                </Link>

                <button
                  type="button"
                  className="admin-profile-menu-item"
                  onClick={() => {
                    toggleTheme();
                    setProfileMenuOpen(false);
                  }}
                >
                  {isDark ? <IconSun size={17} /> : <IconMoon size={17} />}
                  <span>{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
                </button>

                <div style={{
                  padding: '8px 12px',
                  fontSize: '0.74rem',
                  color: '#94a3b8',
                  lineHeight: 1.4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                }}>
                  <span style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#10b981',
                    boxShadow: '0 0 8px rgba(16, 185, 129, 0.65)',
                    flexShrink: 0,
                  }} />
                  <span style={{ fontWeight: 600, color: '#cbd5e1' }}>
                    Session Lock · 30m Idle
                  </span>
                </div>

                <div className="admin-profile-divider" />

                <button
                  type="button"
                  className="admin-profile-menu-item danger"
                  onClick={handleLogout}
                >
                  <IconLogout size={17} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              className={`admin-user-card clickable ${profileMenuOpen ? 'open' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setProfileMenuOpen(prev => !prev);
              }}
              aria-expanded={profileMenuOpen}
              aria-haspopup="menu"
              title="Account & Settings"
            >
              <div className="admin-user-avatar">{initials}</div>
              {isSidebarExpanded && (
                <>
                  <div className="admin-user-info">
                    <span className="admin-user-name">{adminUser.name}</span>
                    <span className="admin-user-role">Administrator</span>
                  </div>
                  <span className={`admin-profile-caret ${profileMenuOpen ? 'open' : ''}`}>
                    <IconChevronDown size={14} />
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area — clicking outside sidebar collapses it */}
      <div className="admin-main" onClick={handleMainCanvasClick}>
        <AdminFeedbackProvider>
          {children}
        </AdminFeedbackProvider>
      </div>
    </div>
  );
}
