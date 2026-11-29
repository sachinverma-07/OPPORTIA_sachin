import { Link } from 'react-router-dom';
import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';
import { isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export function LandingPage() {
  const { language } = useAuth();

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />

      {!isSupabaseConfigured && (
        <div
          className="py-2 px-3 text-center small"
          style={{
            backgroundColor: 'rgba(244, 166, 42, 0.12)',
            borderBottom: '1px solid rgba(244, 166, 42, 0.35)',
            color: '#F4A62A',
          }}
        >
          <i className="bi bi-exclamation-triangle-fill me-2" />
          Supabase Publishable Key not configured in <code>.env.local</code>. Add{' '}
          <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> to connect live database features.
        </div>
      )}

      {/* Hero Section */}
      <section className="py-5 py-lg-5" style={{ borderBottom: '1px solid rgba(213, 196, 174, 0.12)' }}>
        <div className="container-xl py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="op-badge op-badge-verified mb-3">
                <i className="bi bi-shield-check op-text-orange" />
                PS 06 · Opportunity Access for Every Student
              </span>
              <h1 className="op-heading fw-bold display-5 mb-3 op-text-cream">
                Unlock Your <span className="op-text-pink">Opportunities.</span>
              </h1>
              <p className="lead op-text-beige mb-4" style={{ maxWidth: '620px' }}>
                {language === 'hi'
                  ? 'OPPORTIA भारतीय छात्रों को सत्यापित छात्रवृत्तियाँ, इंटर्नशिप, फ़ेलोशिप और प्रतियोगिताएँ खोजने, पात्रता समझने और 30-दिन के रोडमैप के साथ आवेदन करने में मदद करता है।'
                  : 'Discover. Prepare. Apply. Grow. OPPORTIA matches verified scholarships, internships, fellowships, and competitions to your student profile—and tells you exactly what is missing and what to do next.'}
              </p>

              <div className="d-flex flex-wrap gap-3 mb-4">
                <Link to="/explore" className="btn btn-op-primary btn-lg">
                  <i className="bi bi-compass me-2" />
                  Discover Opportunities
                </Link>
                <Link to="/signup" className="btn btn-op-secondary btn-lg">
                  Get Started Free
                  <i className="bi bi-arrow-right ms-2" />
                </Link>
              </div>

              <div className="row g-3 pt-3" style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)', maxWidth: '520px' }}>
                <div className="col-4">
                  <div className="op-heading fw-bold fs-4 op-text-pink">3-State</div>
                  <div className="small op-text-beige">Deterministic Eligibility</div>
                </div>
                <div className="col-4">
                  <div className="op-heading fw-bold fs-4 op-text-orange">100%</div>
                  <div className="small op-text-beige">Official Source Linked</div>
                </div>
                <div className="col-4">
                  <div className="op-heading fw-bold fs-4 op-text-cream">30-Day</div>
                  <div className="small op-text-beige">Gap-to-Roadmap Plan</div>
                </div>
              </div>
            </div>

            {/* Opportunity Discovery Preview */}
            <div className="col-lg-5">
              <div className="op-card p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small text-uppercase fw-semibold op-text-orange">
                    Live Decision Layer Preview
                  </span>
                  <span className="op-badge op-badge-pink">78% Match</span>
                </div>
                <h2 className="op-heading fs-4 fw-bold op-text-cream mb-1">
                  AICTE National Tech Internship
                </h2>
                <p className="small op-text-muted mb-3">AICTE · Ministry of Education</p>

                <div className="op-surface-2 p-3 mb-2 d-flex align-items-start gap-2">
                  <i className="bi bi-check-circle-fill text-success mt-1" />
                  <span className="small op-text-cream">B.Tech 2nd Year & Python skill verified</span>
                </div>
                <div className="op-surface-2 p-3 mb-3 d-flex align-items-start gap-2">
                  <i className="bi bi-exclamation-triangle-fill op-text-orange mt-1" />
                  <span className="small op-text-beige">
                    Potentially Eligible: Missing SQL, Git & Resume upload
                  </span>
                </div>

                <div className="p-3 rounded-3" style={{ backgroundColor: '#F0D9B5', border: '1px solid #D5C4AE' }}>
                  <div className="small fw-semibold op-text-orange mb-1">Generated 30-Day Roadmap</div>
                  <div className="small op-text-cream">
                    Week 1: SQL Basics (SWAYAM) → Week 2: Git Portfolio → Week 3: Apply
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How OPPORTIA Works */}
      <section className="py-5">
        <div className="container-xl py-3">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: '680px' }}>
            <h2 className="op-section-title mb-2">How OPPORTIA Works</h2>
            <p className="op-text-beige mb-0">
              Built for rural students, small-town learners, and first-generation applicants—turning scattered portals into one clear decision flow.
            </p>
          </div>

          <div className="row g-4">
            {[
              {
                icon: 'bi-person-badge',
                title: '1. Student Profile',
                desc: 'Add your education, course, location, and skills. Sensitive fields stay optional and private.',
              },
              {
                icon: 'bi-check2-square',
                title: '2. 3-State Eligibility',
                desc: 'Deterministic rules classify listings as Eligible, Potentially Eligible, or Not Eligible.',
              },
              {
                icon: 'bi-folder-check',
                title: '3. Document Passport',
                desc: 'Track marksheets, income/bonafide certificates, and resume readiness privately.',
              },
              {
                icon: 'bi-map',
                title: '4. 30-Day Roadmap',
                desc: 'Convert missing skills into weekly tasks with free SWAYAM & NPTEL resources.',
              },
            ].map((step) => (
              <div key={step.title} className="col-sm-6 col-lg-3">
                <div className="op-card p-4 h-100">
                  <div
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: '44px', height: '44px', backgroundColor: '#F0D9B5', color: '#EC4899' }}
                  >
                    <i className={`bi ${step.icon} fs-5`} />
                  </div>
                  <h3 className="op-heading fs-5 fw-bold mb-2">{step.title}</h3>
                  <p className="small op-text-beige mb-0">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Verification */}
      <section className="py-5">
        <div className="container-xl">
          <div className="op-card p-4 p-lg-5 text-center">
            <span className="op-badge op-badge-verified mb-3">
              <i className="bi bi-patch-check-fill op-text-orange" />
              Verified Provenance · Row Level Security
            </span>
            <h2 className="op-section-title mb-2">
              Every listing links to its official source and last-verified date.
            </h2>
            <p className="op-text-beige mx-auto mb-4" style={{ maxWidth: '640px' }}>
              OPPORTIA never invents deadlines or eligibility criteria. Deterministic rules decide eligibility, and AI explains the steps in plain English or Hindi.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <Link to="/signup" className="btn btn-op-primary">
                Create Free Student Account
              </Link>
              <Link to="/how-it-works" className="btn btn-op-outline">
                Read Full Workflow
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
