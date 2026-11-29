import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';

export function AboutPage() {
  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      <main className="container-xl py-5 flex-grow-1">
        <span className="op-badge op-badge-pink mb-3">About OPPORTIA · PS 06</span>
        <h1 className="op-page-title mb-3">
          Opportunity Access for Every Student in India
        </h1>
        <p className="op-text-beige mb-5" style={{ maxWidth: '760px' }}>
          OPPORTIA bridges the gap between scattered scholarship, internship, fellowship, and competition portals and the students who need them most—especially first-generation learners and students from rural areas and small towns.
        </p>

        <div className="row g-4">
          {[
            {
              icon: 'bi-patch-check',
              title: 'Official Source Verification',
              desc: 'Every published opportunity links to an official government, university, or organizer URL and carries a last-verified date.',
            },
            {
              icon: 'bi-cpu',
              title: 'Deterministic Eligibility + AI Guidance',
              desc: 'Deterministic backend logic evaluates criteria honestly; AI explains requirements and next steps without inventing rules.',
            },
            {
              icon: 'bi-lock',
              title: 'Private Document Passport',
              desc: 'Student documents are stored in private owner-only Supabase Storage buckets protected by Row Level Security.',
            },
            {
              icon: 'bi-translate',
              title: 'Bilingual & Low-Bandwidth Ready',
              desc: 'Simple English and Hindi interface labels ensure clarity without heavy graphics or bloated bundles.',
            },
          ].map((item) => (
            <div key={item.title} className="col-md-6">
              <div className="op-card p-4 h-100">
                <i className={`bi ${item.icon} fs-4 op-text-pink`} />
                <h2 className="op-heading fs-5 fw-bold mt-3 mb-2">{item.title}</h2>
                <p className="small op-text-beige mb-0">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
