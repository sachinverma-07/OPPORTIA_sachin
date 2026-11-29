import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UI_COPY } from '../../lib/i18n';

export function Navbar() {
  const { user, role, language, setLanguage, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const t = UI_COPY[language];

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `nav-link px-3 py-2 text-decoration-none fw-medium ${
      isActive ? 'op-text-pink fw-semibold' : 'op-text-beige'
    }`;

  return (
    <header className="navbar navbar-expand-lg op-navbar sticky-top py-2">
      <div className="container-xl">
        <Link to="/" className="navbar-brand d-flex align-items-center gap-2 text-decoration-none">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{
              width: '36px',
              height: '36px',
              backgroundColor: '#EC4899',
              color: '#FFFFFF',
            }}
          >
            <i className="bi bi-compass-fill fs-5" />
          </span>
          <div>
            <div className="op-heading fw-bold fs-5 lh-1 op-text-cream">OPPORTIA</div>
            <div style={{ fontSize: '11px', color: '#64748B' }}>Unlock Your Opportunities.</div>
          </div>
        </Link>

        <button
          type="button"
          className="navbar-toggler border-secondary text-dark"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} fs-4`} />
        </button>

        <div className={`collapse navbar-collapse ${open ? 'show mt-3 mt-lg-0' : ''}`}>
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
            <li className="nav-item">
              <NavLink to="/explore" className={navClass} onClick={() => setOpen(false)}>
                {t.explore}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/how-it-works" className={navClass} onClick={() => setOpen(false)}>
                How It Works
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/about" className={navClass} onClick={() => setOpen(false)}>
                About
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="/contact" className={navClass} onClick={() => setOpen(false)}>
                Contact
              </NavLink>
            </li>
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="btn btn-op-outline btn-sm d-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-translate op-text-orange" />
              {language === 'en' ? 'हिंदी' : 'English'}
            </button>

            {user ? (
              <>
                <Link to="/dashboard" className="btn btn-op-primary btn-sm text-nowrap">
                  <i className="bi bi-grid-1x2-fill me-1" />
                  {t.dashboard}
                </Link>
                {role === 'admin' && (
                  <Link to="/admin" className="btn btn-op-secondary btn-sm text-nowrap">
                    <i className="bi bi-shield-check me-1 op-text-orange" />
                    Admin
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-op-outline btn-sm"
                  aria-label="Log out"
                >
                  <i className="bi bi-box-arrow-right" />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-op-outline btn-sm text-nowrap">
                  {t.login}
                </Link>
                <Link to="/signup" className="btn btn-op-primary btn-sm text-nowrap">
                  {t.signup}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
