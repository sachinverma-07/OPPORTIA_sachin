import { Link } from 'react-router-dom';
import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';

export function HowItWorksPage() {
  const steps = [
    {
      num: '01',
      icon: 'bi-person-plus',
      title: 'Create Your Student Profile',
      desc: 'Enter your education level, course, year, academic score, location, and skills. Sensitive fields like income bracket are optional.',
    },
    {
      num: '02',
      icon: 'bi-check2-square',
      title: 'Check 3-State Deterministic Eligibility',
      desc: 'OPPORTIA classifies every verified opportunity as Eligible, Potentially Eligible, or Not Eligible with met, missing, and uncertain conditions.',
    },
    {
      num: '03',
      icon: 'bi-folder-check',
      title: 'Prepare Documents & Track Applications',
      desc: 'Mark documents ready in your private Document Passport and manage applications on a Kanban board from Saved to Selected.',
    },
    {
      num: '04',
      icon: 'bi-map',
      title: 'Bridge Skill Gaps with a 30-Day Roadmap',
      desc: 'Turn missing skills into weekly tasks with free SWAYAM/NPTEL resources and request guidance from matched mentors.',
    },
  ];

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl py-5 flex-grow-1">
        <h1 className="op-page-title mb-2">How OPPORTIA Works</h1>
        <p className="op-text-beige mb-4">From discovery to submission in four structured stages.</p>

        <div className="d-flex flex-column gap-3 mb-5">
          {steps.map((s) => (
            <div key={s.num} className="op-card p-4 d-flex flex-column flex-sm-row align-items-start align-items-sm-center gap-4">
              <div
                className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{ width: '56px', height: '56px', backgroundColor: '#F0D9B5', color: '#EC4899' }}
              >
                <i className={`bi ${s.icon} fs-4`} />
              </div>
              <div>
                <div className="small fw-bold text-uppercase op-text-orange">Step {s.num}</div>
                <h2 className="op-heading fs-5 fw-bold mt-1 mb-1">{s.title}</h2>
                <p className="small op-text-beige mb-0">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/signup" className="btn btn-op-primary btn-lg">
            Start Your Journey <i className="bi bi-arrow-right ms-2" />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
