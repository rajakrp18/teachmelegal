"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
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
  IconChevronRight,
  IconChevronLeft,
  IconArrowUpRight,
  IconLogout
} from '@/components/Icons';
import './admin.css';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [adminUser, setAdminUser] = useState({ name: 'Adv. Prashant Jha', email: 'admin@teachmelegal.com' });

  useEffect(() => {
    const savedTheme = localStorage.getItem('adminTheme');
    if (savedTheme === 'dark') setIsDark(true);

    const savedSidebar = localStorage.getItem('adminSidebar');
    if (savedSidebar === 'collapsed') setIsSidebarExpanded(false);

    fetch('/api/admin/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data?.authenticated && data.admin) {
          setAdminUser(data.admin);
        }
      })
      .catch(() => {});
  }, [pathname]);

  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    return <>{children}</>;
  }

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('adminTheme', newTheme ? 'dark' : 'light');
  };

  const toggleSidebar = () => {
    const newState = !isSidebarExpanded;
    setIsSidebarExpanded(newState);
    localStorage.setItem('adminSidebar', newState ? 'expanded' : 'collapsed');
  };

  const handleMainCanvasClick = () => {
    if (isSidebarExpanded) {
      setIsSidebarExpanded(false);
      localStorage.setItem('adminSidebar', 'collapsed');
    }
  };

  const handleLogout = async () => {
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
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div
          className="admin-brand-wrapper"
          onClick={() => {
            if (!isSidebarExpanded) toggleSidebar();
          }}
          title={!isSidebarExpanded ? "Click to expand sidebar" : ""}
          style={{ cursor: !isSidebarExpanded ? "pointer" : "default" }}
        >
          <Link
            href="/admin"
            className="admin-brand"
            onClick={(e) => {
              if (!isSidebarExpanded) {
                e.preventDefault();
                toggleSidebar();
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

          {isSidebarExpanded ? (
            <button
              type="button"
              className="admin-sidebar-toggle"
              onClick={(e) => {
                e.stopPropagation();
                toggleSidebar();
              }}
              title="Collapse Sidebar"
              aria-label="Collapse Sidebar"
            >
              <IconChevronLeft size={16} />
            </button>
          ) : (
            <button
              type="button"
              className="admin-sidebar-expand-btn"
              onClick={(e) => {
                e.stopPropagation();
                toggleSidebar();
              }}
              title="Expand Sidebar"
              aria-label="Expand Sidebar"
            >
              <IconChevronRight size={16} />
            </button>
          )}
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

          <div style={{ margin: '10px 6px 4px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px' }}>
            <Link
              href="/"
              className="admin-nav-item"
              title={!isSidebarExpanded ? 'View Live Website' : ''}
              style={{ color: '#e2e8f0' }}
            >
              <span className="admin-nav-icon"><IconArrowUpRight size={18} /></span>
              {isSidebarExpanded && <span className="admin-nav-label">View Live Website</span>}
            </Link>
          </div>
        </nav>

        <div className="admin-sidebar-footer">
          <button
            type="button"
            className="admin-theme-toggle"
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <span className="theme-icon">
              {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
            </span>
            {isSidebarExpanded && (
              <span className="theme-label">{isDark ? 'Switch to Light' : 'Switch to Dark'}</span>
            )}
          </button>

          <button
            type="button"
            className="admin-theme-toggle"
            onClick={handleLogout}
            title="Sign out of Admin Portal"
            style={{ color: '#fca5a5', borderColor: 'rgba(239, 68, 68, 0.25)' }}
          >
            <span className="theme-icon"><IconLogout size={17} /></span>
            {isSidebarExpanded && <span className="theme-label">Sign Out</span>}
          </button>

          <div className="admin-user-card" title={`${adminUser.name} (Administrator)`}>
            <div className="admin-user-avatar">{initials}</div>
            {isSidebarExpanded && (
              <div className="admin-user-info">
                <span className="admin-user-name">{adminUser.name}</span>
                <span className="admin-user-role">Administrator</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main" onClick={handleMainCanvasClick}>
        {children}
      </div>
    </div>
  );
}
