import { useMemo, useState } from 'react';
import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { evaluateEligibility } from '../../lib/eligibility';

const CATEGORIES = [
  { slug: 'all', label: 'All Categories' },
  { slug: 'scholarship', label: 'Scholarships' },
  { slug: 'internship', label: 'Internships' },
  { slug: 'fellowship', label: 'Fellowships' },
  { slug: 'hackathon', label: 'Hackathons' },
  { slug: 'skill-course', label: 'Skill Courses' },
];

export function PublicExplorePage({ embedded = false }: { embedded?: boolean }) {
  const { opportunities, loading, error } = useOpportunities();
  const { profile, language } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [mode, setMode] = useState('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return opportunities.filter((opp) => {
      if (category !== 'all' && opp.category_slug !== category) return false;
      if (mode !== 'all' && opp.mode !== mode) return false;
      if (!q) return true;
      return (
        opp.title.toLowerCase().includes(q) ||
        opp.organization.toLowerCase().includes(q) ||
        opp.description.toLowerCase().includes(q) ||
        opp.required_skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [opportunities, search, category, mode]);

  const content = (
    <div className={embedded ? '' : 'container-xl py-5 flex-grow-1'}>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-end gap-2 mb-4">
        <div>
          <h1 className="op-page-title mb-1">Verified Opportunity Directory</h1>
          <p className="small op-text-beige mb-0">
            Every listing is linked to an official source and reviewed before verification.
          </p>
        </div>
        <span className="small fw-semibold op-text-orange">
          Showing {filtered.length} verified opportunities
        </span>
      </div>

      {/* Category Chips */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {CATEGORIES.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCategory(c.slug)}
            className={`btn btn-sm ${category === c.slug ? 'btn-op-primary' : 'btn-op-outline'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Search & Mode Filters */}
      <div className="op-card p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-8">
            <div className="input-group">
              <span className="input-group-text op-input border-end-0">
                <i className="bi bi-search op-text-muted" />
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search scholarships, AICTE, Python, SIH..."
                className="form-control op-input border-start-0"
              />
            </div>
          </div>
          <div className="col-md-4">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="form-select op-input"
              aria-label="Filter by mode"
            >
              <option value="all">All Modes</option>
              <option value="online">Online</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div
          className="p-3 rounded-3 mb-4 small d-flex align-items-start gap-2"
          style={{
            backgroundColor: 'rgba(244, 166, 42, 0.12)',
            border: '1px solid rgba(244, 166, 42, 0.35)',
            color: '#F4A62A',
          }}
        >
          <i className="bi bi-exclamation-triangle-fill mt-1" />
          <div>
            <div className="fw-semibold">Unable to load opportunities from Supabase</div>
            <div>{error}</div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="row g-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="col-md-6 col-lg-4">
              <div className="op-card p-4" style={{ height: '240px', opacity: 0.6 }} />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-funnel fs-2 op-text-muted" />
          <p className="fw-semibold op-text-cream mt-2 mb-1">
            No opportunities match your filters. Try removing a filter.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map((opp) => (
            <div key={opp.id} className="col-md-6 col-lg-4">
              <OpportunityCard
                opportunity={opp}
                eligibility={profile ? evaluateEligibility(profile, opp) : undefined}
                lang={language}
                detailBasePath={embedded ? '/dashboard/opportunities' : '/opportunities'}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      {content}
      <Footer />
    </div>
  );
}
