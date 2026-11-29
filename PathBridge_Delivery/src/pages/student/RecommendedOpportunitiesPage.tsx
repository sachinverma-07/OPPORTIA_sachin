import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateEligibility } from '../../lib/eligibility';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import type { StudentDocument } from '../../types/database';

export function RecommendedOpportunitiesPage() {
  const { user, profile, language } = useAuth();
  const { opportunities, loading } = useOpportunities();
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    Promise.all([
      supabase.from('student_documents').select('*').eq('user_id', user.id),
      supabase.from('saved_opportunities').select('opportunity_id').eq('user_id', user.id),
    ]).then(([docsRes, savedRes]) => {
      setDocuments((docsRes.data ?? []) as StudentDocument[]);
      setSavedIds(new Set((savedRes.data ?? []).map((r) => r.opportunity_id)));
    });
  }, [user]);

  const toggleSave = async (oppId: string) => {
    if (!user) return;
    if (savedIds.has(oppId)) {
      await supabase.from('saved_opportunities').delete().eq('user_id', user.id).eq('opportunity_id', oppId);
      setSavedIds((p) => {
        const n = new Set(p);
        n.delete(oppId);
        return n;
      });
    } else {
      await supabase.from('saved_opportunities').insert({ user_id: user.id, opportunity_id: oppId });
      setSavedIds((p) => new Set(p).add(oppId));
    }
  };

  const ranked = useMemo(() => {
    return opportunities
      .map((opp) => ({ opp, elig: evaluateEligibility(profile, opp, documents) }))
      .sort((a, b) => b.elig.matchScore - a.elig.matchScore);
  }, [opportunities, profile, documents]);

  return (
    <div>
      <div className="mb-4">
        <span className="op-badge op-badge-pink mb-2">
          <i className="bi bi-stars" />
          Explainable Matching Engine
        </span>
        <h1 className="op-page-title mb-1">AI-Recommended Opportunities</h1>
        <p className="small op-text-beige mb-0">
          Ranked by deterministic eligibility, skills overlap, interests, and document readiness.
        </p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Computing recommendations...</div>
      ) : (
        <div className="row g-4">
          {ranked.map(({ opp, elig }) => (
            <div key={opp.id} className="col-md-6 col-lg-4 d-flex flex-column">
              <div className="flex-grow-1">
                <OpportunityCard
                  opportunity={opp}
                  eligibility={elig}
                  isSaved={savedIds.has(opp.id)}
                  onToggleSave={toggleSave}
                  lang={language}
                  detailBasePath="/dashboard/opportunities"
                />
              </div>
              {elig.matchReasons.length > 0 && (
                <div className="op-surface-2 px-3 py-2 mt-2 small op-text-beige">
                  <strong className="op-text-cream">Why matched: </strong>
                  {elig.matchReasons.join(' · ')}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
