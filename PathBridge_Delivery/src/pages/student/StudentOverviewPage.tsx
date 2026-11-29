import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { computeProfileCompletion, evaluateEligibility } from '../../lib/eligibility';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import type { ApplicationRecord, StudentDocument } from '../../types/database';

export function StudentOverviewPage() {
  const { user, profile, language } = useAuth();
  const { opportunities, loading } = useOpportunities();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [documents, setDocuments] = useState<StudentDocument[]>([]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    Promise.all([
      supabase.from('saved_opportunities').select('opportunity_id').eq('user_id', user.id),
      supabase.from('applications').select('*').eq('user_id', user.id),
      supabase.from('student_documents').select('*').eq('user_id', user.id),
    ]).then(([savedRes, appsRes, docsRes]) => {
      setSavedIds(new Set((savedRes.data ?? []).map((r) => r.opportunity_id)));
      setApplications((appsRes.data ?? []) as ApplicationRecord[]);
      setDocuments((docsRes.data ?? []) as StudentDocument[]);
    });
  }, [user]);

  const toggleSave = async (oppId: string) => {
    if (!user) return;
    if (savedIds.has(oppId)) {
      await supabase.from('saved_opportunities').delete().eq('user_id', user.id).eq('opportunity_id', oppId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(oppId);
        return next;
      });
    } else {
      await supabase.from('saved_opportunities').insert({ user_id: user.id, opportunity_id: oppId });
      setSavedIds((prev) => new Set(prev).add(oppId));
    }
  };

  const completion = computeProfileCompletion(profile);
  const ranked = opportunities
    .map((opp) => ({ opp, elig: evaluateEligibility(profile, opp, documents) }))
    .sort((a, b) => b.elig.matchScore - a.elig.matchScore);

  const eligibleOrPotentialCount = ranked.filter((r) => r.elig.state !== 'not_eligible').length;
  const readyDocsCount = documents.filter((d) => d.status === 'ready' || d.status === 'verified').length;

  return (
    <div className="d-flex flex-column gap-4">
      {/* Welcome Banner */}
      <div className="op-card p-4 p-sm-5">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <h1 className="op-page-title mb-1">
              {profile?.full_name ? `Welcome back, ${profile.full_name}` : 'Student Opportunity Overview'}
            </h1>
            <p className="small op-text-beige mb-0">
              {profile?.course || 'Set your course'} {profile?.institution ? `· ${profile.institution}` : ''}
            </p>
          </div>
          <Link to="/dashboard/profile" className="btn btn-op-primary btn-sm">
            Update Profile ({completion.percentage}%) <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>

        <div className="mt-4">
          <div className="d-flex justify-content-between small op-text-beige mb-1">
            <span>Profile Completeness</span>
            <span className="fw-semibold op-text-cream">{completion.percentage}%</span>
          </div>
          <div className="progress" style={{ height: '8px', backgroundColor: '#334155' }}>
            <div
              className="progress-bar"
              style={{ width: `${completion.percentage}%`, backgroundColor: '#EC4899' }}
            />
          </div>
          {completion.missingFields.length > 0 && (
            <p className="small op-text-orange mt-2 mb-0">
              Add {completion.missingFields.slice(0, 3).join(', ')} to turn uncertain checks into confirmed eligibility.
            </p>
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="row g-3">
        {[
          {
            to: '/dashboard/recommended',
            label: 'Realistic Matches',
            value: eligibleOrPotentialCount,
            sub: 'Eligible or potentially eligible',
            icon: 'bi-stars',
            color: '#EC4899',
          },
          {
            to: '/dashboard/tracker',
            label: 'Tracked Applications',
            value: applications.length,
            sub: `${applications.filter((a) => a.status === 'applied').length} submitted`,
            icon: 'bi-kanban',
            color: '#F4A62A',
          },
          {
            to: '/dashboard/documents',
            label: 'Documents Ready',
            value: readyDocsCount,
            sub: 'In private Document Passport',
            icon: 'bi-folder-check',
            color: '#10B981',
          },
          {
            to: '/dashboard/saved',
            label: 'Saved Opportunities',
            value: savedIds.size,
            sub: 'Bookmarked for review',
            icon: 'bi-bookmark-fill',
            color: '#F0D9B5',
          },
        ].map((kpi) => (
          <div key={kpi.to} className="col-sm-6 col-lg-3">
            <Link to={kpi.to} className="op-card p-4 d-block text-decoration-none h-100">
              <div className="d-flex justify-content-between align-items-center small op-text-muted">
                <span>{kpi.label}</span>
                <i className={`bi ${kpi.icon}`} style={{ color: kpi.color }} />
              </div>
              <div className="op-heading fw-bold fs-2 op-text-cream mt-2">{kpi.value}</div>
              <div className="small op-text-beige">{kpi.sub}</div>
            </Link>
          </div>
        ))}
      </div>

      {/* Top Matched Opportunities */}
      <div>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h2 className="op-section-title mb-0">Top Matched Verified Opportunities</h2>
            <p className="small op-text-muted mb-0">
              Ranked deterministically using your education level, income bracket, location, and skills.
            </p>
          </div>
          <Link to="/dashboard/recommended" className="text-decoration-none small fw-semibold op-text-pink">
            View all matches →
          </Link>
        </div>

        {loading ? (
          <div className="small op-text-muted">Loading matches...</div>
        ) : (
          <div className="row g-4">
            {ranked.slice(0, 3).map(({ opp, elig }) => (
              <div key={opp.id} className="col-md-6 col-lg-4">
                <OpportunityCard
                  opportunity={opp}
                  eligibility={elig}
                  isSaved={savedIds.has(opp.id)}
                  onToggleSave={toggleSave}
                  lang={language}
                  detailBasePath="/dashboard/opportunities"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="row g-3">
        <div className="col-md-6">
          <Link to="/dashboard/gaps" className="op-card p-4 d-flex align-items-center justify-content-between text-decoration-none">
            <div className="d-flex align-items-center gap-3">
              <i className="bi bi-bullseye fs-4 op-text-pink" />
              <div>
                <div className="fw-bold op-text-cream small">Run Opportunity Gap Detector</div>
                <div className="small op-text-muted">See missing skills & build a 30-day learning plan</div>
              </div>
            </div>
            <i className="bi bi-arrow-right op-text-beige" />
          </Link>
        </div>
        <div className="col-md-6">
          <Link to="/dashboard/eligibility" className="op-card p-4 d-flex align-items-center justify-content-between text-decoration-none">
            <div className="d-flex align-items-center gap-3">
              <i className="bi bi-check2-square fs-4 op-text-orange" />
              <div>
                <div className="fw-bold op-text-cream small">Interactive Eligibility Checker</div>
                <div className="small op-text-muted">Inspect every met, missing, and uncertain condition</div>
              </div>
            </div>
            <i className="bi bi-arrow-right op-text-beige" />
          </Link>
        </div>
      </div>
    </div>
  );
}
