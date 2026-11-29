import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

const STUDENT_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Overview', icon: 'bi-grid-1x2-fill', end: true },
  { to: '/dashboard/explore', label: 'Explore Opportunities', icon: 'bi-compass' },
  { to: '/dashboard/recommended', label: 'AI Recommended', icon: 'bi-stars' },
  { to: '/dashboard/eligibility', label: 'Eligibility Checker', icon: 'bi-check2-square' },
  { to: '/dashboard/tracker', label: 'Application Tracker', icon: 'bi-kanban' },
  { to: '/dashboard/assistant-guide', label: 'Application Assistant', icon: 'bi-list-check' },
  { to: '/dashboard/deadlines', label: 'Deadline Radar', icon: 'bi-calendar-event' },
  { to: '/dashboard/documents', label: 'Document Passport', icon: 'bi-folder-check' },
  { to: '/dashboard/gaps', label: 'Gap Detector', icon: 'bi-bullseye' },
  { to: '/dashboard/roadmap', label: '30-Day Roadmap', icon: 'bi-map' },
  { to: '/dashboard/mentors', label: 'Mentor Connect', icon: 'bi-people' },
  { to: '/dashboard/ai', label: 'AI Student Assistant', icon: 'bi-chat-dots' },
  { to: '/dashboard/notifications', label: 'Notifications', icon: 'bi-bell' },
  { to: '/dashboard/saved', label: 'Saved', icon: 'bi-bookmark' },
  { to: '/dashboard/profile', label: 'My Profile', icon: 'bi-person' },
  { to: '/dashboard/settings', label: 'Settings', icon: 'bi-gear' },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Admin Overview', icon: 'bi-bar-chart-line', end: true },
  { to: '/admin/verify', label: 'Verification Queue', icon: 'bi-patch-check' },
  { to: '/admin/opportunities', label: 'Manage Opportunities', icon: 'bi-compass' },
  { to: '/admin/opportunities/new', label: 'Add Opportunity', icon: 'bi-plus-circle' },
  { to: '/admin/students', label: 'Manage Students', icon: 'bi-people' },
  { to: '/admin/mentors', label: 'Mentor Management', icon: 'bi-person-check' },
  { to: '/admin/users', label: 'User Roles', icon: 'bi-shield-lock' },
  { to: '/admin/reports', label: 'Flagged Reports', icon: 'bi-flag' },
  { to: '/admin/analytics', label: 'Platform Analytics', icon: 'bi-graph-up-arrow' },
];

export function DashboardLayout({
  mode = 'student',
  children,
}: {
  mode?: 'student' | 'admin';
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { profile, role, language, setLanguage, signOut } = useAuth();
  const navigate = useNavigate();
  const navItems = mode === 'admin' ? ADMIN_NAV : STUDENT_NAV;

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="d-flex min-vh-100 op-page-bg">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-lg-none"
          style={{ backgroundColor: 'rgba(0,0,0,0.65)', zIndex: 1040 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar (#1F2937) */}
      <aside
        className={`op-sidebar d-flex flex-column flex-shrink-0 ${
          mobileOpen ? 'position-fixed top-0 start-0 h-100' : 'd-none d-lg-flex'
        }`}
        style={{ zIndex: 1045 }}
      >
        <div
          className="d-flex align-items-center justify-content-between px-3"
          style={{ height: '64px', borderBottom: '1px solid rgba(213, 196, 174, 0.14)' }}
        >
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{ width: '32px', height: '32px', backgroundColor: '#EC4899', color: '#FFFFFF' }}
            >
              <i className="bi bi-compass-fill" />
            </span>
            <div>
              <div className="op-heading fw-bold lh-1 op-text-cream">OPPORTIA</div>
              <div className="text-uppercase" style={{ fontSize: '10px', color: '#F4A62A' }}>
                {mode === 'admin' ? 'Admin Console' : 'Student Portal'}
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="btn btn-sm text-dark d-lg-none"
            aria-label="Close sidebar"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <nav className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-1" aria-label="Dashboard navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `op-nav-link ${isActive ? 'active' : ''}`}
            >
              <i className={`bi ${item.icon}`} />
              <span className="text-truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 d-flex flex-column gap-2" style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}>
          {role === 'admin' && (
            <Link
              to={mode === 'admin' ? '/dashboard' : '/admin'}
              className="btn btn-op-secondary btn-sm w-100"
            >
              <i className="bi bi-shield-check me-1 op-text-orange" />
              {mode === 'admin' ? 'Student View' : 'Admin Console'}
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-op-outline btn-sm w-100 text-start"
          >
            <i className="bi bi-box-arrow-right me-2" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="d-flex flex-column flex-grow-1 min-w-0">
        <header className="op-topbar sticky-top d-flex align-items-center justify-content-between px-3 px-lg-4">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="btn btn-op-outline btn-sm d-lg-none"
              aria-label="Open menu"
            >
              <i className="bi bi-list fs-5" />
            </button>
            <span className="small fw-medium op-text-beige">
              {profile?.full_name ? `Welcome, ${profile.full_name}` : 'OPPORTIA Workspace'}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link
              to="/dashboard/notifications"
              className="btn btn-op-outline btn-sm"
              aria-label="Notifications"
            >
              <i className="bi bi-bell" />
            </Link>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="btn btn-op-outline btn-sm d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-translate op-text-orange" />
              {language === 'en' ? 'हिंदी' : 'English'}
            </button>
            <Link to="/explore" className="btn btn-op-secondary btn-sm d-none d-sm-inline-flex">
              Public Directory
            </Link>
          </div>
        </header>

        <main className="flex-grow-1 p-3 p-sm-4 p-lg-5" style={{ maxWidth: '1280px', width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
