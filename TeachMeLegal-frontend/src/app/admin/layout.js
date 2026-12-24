"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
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
  IconLogout
} from '@/components/Icons';
import './admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [adminUser, setAdminUser] = useState({ name: 'Adv. Prashant Jha', email: 'admin@teachmelegal.com' });
  const profileRef = useRef(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('adminTheme');
    if (savedTheme === 'dark') setIsDark(true);

    const savedSidebar = localStorage.getItem('adminSidebar');
    if (savedSidebar === 'collapsed') setIsSidebarExpanded(false);

    if (pathname === '/admin/login' || pathname === '/admin/login/') {
      return;
    }

    let active = true;
    const verifyActiveSession = async () => {
      try {
        const res = await fetch('/api/admin/auth/me', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;

        if (!res.ok || !data?.authenticated) {
          router.replace('/admin/login');
          router.refresh();
          return;
        }
        if (data.admin) {
          setAdminUser(data.admin);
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

  if (pathname === '/admin/login' || pathname === '/admin/login/') {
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
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } catch (e) {}
    router.push('/admin/login');
    router.refresh();
  };

  const navItems = [
    { label: 'Dashboard Overview', href: '/admin', icon: <IconDashboard size={19} /> },
    { label: 'Users & Scholars', href: '/admin/users', icon: <IconUsers size={19} /> },
    { label: 'Manage Blogs', href: '/admin/blogs', icon: <IconBlog size={19} /> },
    { label: 'Write New Blog', href: '/admin/blogs/new', icon: <IconEdit size={19} /> },
    { label: 'Manage Courses', href: '/admin/courses', icon: <IconGraduationCap size={19} /> },
    { label: 'Manage Books & Notes', href: '/admin/books', icon: <IconBookOpen size={19} /> },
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
                {isSidebarExpanded && <span className="admin-nav-label">{item.label}</span>}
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
        {children}
      </div>
    </div>
  );
}
