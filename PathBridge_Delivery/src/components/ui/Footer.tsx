import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="op-footer py-5 mt-auto">
      <div className="container-xl">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="d-flex align-items-center gap-2">
              <span
                className="d-inline-flex align-items-center justify-content-center rounded-3"
                style={{ width: '32px', height: '32px', backgroundColor: '#EC4899', color: '#FFFFFF' }}
              >
                <i className="bi bi-compass-fill" />
              </span>
              <span className="op-heading fw-bold fs-5 op-text-cream">OPPORTIA</span>
            </div>
            <p className="mt-3 mb-3 small op-text-beige" style={{ maxWidth: '420px' }}>
              Unlock Your Opportunities. Discover. Prepare. Apply. Grow. Built for PS 06 — Opportunity Access for Every Student.
            </p>
            <span className="op-badge op-badge-verified">
              <i className="bi bi-shield-check op-text-orange" />
              Deterministic Eligibility · Official Source Linked
            </span>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="op-heading fw-bold small text-uppercase op-text-cream mb-3">Platform</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/explore" className="text-decoration-none op-text-beige">Explore Opportunities</Link></li>
              <li><Link to="/how-it-works" className="text-decoration-none op-text-beige">How It Works</Link></li>
              <li><Link to="/about" className="text-decoration-none op-text-beige">About OPPORTIA</Link></li>
              <li><Link to="/contact" className="text-decoration-none op-text-beige">Contact & Support</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-4">
            <h6 className="op-heading fw-bold small text-uppercase op-text-cream mb-3">Student & Admin</h6>
            <ul className="list-unstyled small d-flex flex-column gap-2">
              <li><Link to="/signup" className="text-decoration-none op-text-beige">Create Free Account</Link></li>
              <li><Link to="/login" className="text-decoration-none op-text-beige">Student Login</Link></li>
              <li><Link to="/dashboard" className="text-decoration-none op-text-beige">Student Dashboard</Link></li>
              <li><Link to="/admin" className="text-decoration-none op-text-beige">Admin Verification Console</Link></li>
            </ul>
          </div>
        </div>

        <hr className="my-4" style={{ borderColor: 'rgba(213, 196, 174, 0.14)' }} />
        <div className="d-flex flex-column flex-sm-row justify-content-between gap-2 small op-text-muted">
          <span>© {new Date().getFullYear()} OPPORTIA. Built for Indian students, first-gen learners, and small-town talent.</span>
          <span>Always verify final deadlines on official portals before applying.</span>
        </div>
      </div>
    </footer>
  );
}
