import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { evaluateEligibility } from '../../lib/eligibility';
import type { Opportunity } from '../../types/database';

export function SavedOpportunitiesPage() {
  const { user, profile, language } = useAuth();
  const [savedOpps, setSavedOpps] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('saved_opportunities')
      .select('opportunity_id, opportunities(*)')
      .eq('user_id', user.id);

    const list = (data ?? [])
      .map((row) => (row as unknown as { opportunities: Opportunity }).opportunities)
      .filter(Boolean);
    setSavedOpps(list);
    setLoading(false);
  };

  useEffect(() => {
    loadSaved();
  }, [user]);

  const handleUnsave = async (oppId: string) => {
    if (!user) return;
    await supabase
      .from('saved_opportunities')
      .delete()
      .eq('user_id', user.id)
      .eq('opportunity_id', oppId);
    setSavedOpps((prev) => prev.filter((o) => o.id !== oppId));
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="op-page-title mb-1">Saved Opportunities</h1>
        <p className="small op-text-beige mb-0">
          Opportunities you bookmarked to review and prepare documents for.
        </p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading saved opportunities...</div>
      ) : savedOpps.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-bookmark fs-2 op-text-muted" />
          <p className="fw-semibold op-text-cream mt-2 mb-3">No saved opportunities yet</p>
          <Link to="/dashboard/explore" className="btn btn-op-primary btn-sm">
            Explore Verified Opportunities
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {savedOpps.map((opp) => (
            <div key={opp.id} className="col-md-6 col-lg-4">
              <OpportunityCard
                opportunity={opp}
                eligibility={evaluateEligibility(profile, opp)}
                isSaved={true}
                onToggleSave={handleUnsave}
                lang={language}
                detailBasePath="/dashboard/opportunities"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
