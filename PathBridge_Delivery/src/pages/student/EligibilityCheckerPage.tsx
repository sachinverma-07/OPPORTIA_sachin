import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateEligibility, type EligibilityState } from '../../lib/eligibility';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { EligibilityBadge } from '../../components/ui/Badges';
import { askPathBridgeAI } from '../../lib/aiClient';
import type { StudentDocument } from '../../types/database';

export function EligibilityCheckerPage() {
  const { user, profile, language } = useAuth();
  const { opportunities, loading } = useOpportunities();
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [filterState, setFilterState] = useState<'all' | EligibilityState>('all');
  const [aiNotes, setAiNotes] = useState<Record<string, string>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from('student_documents')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data }) => setDocuments((data ?? []) as StudentDocument[]));
  }, [user]);

  const evaluated = opportunities
    .map((opp) => ({ opp, elig: evaluateEligibility(profile, opp, documents) }))
    .filter((item) => (filterState === 'all' ? true : item.elig.state === filterState));

  const explainOne = async (oppId: string) => {
    const found = evaluated.find((e) => e.opp.id === oppId);
    if (!found) return;
    setAiLoadingId(oppId);
    const res = await askPathBridgeAI({
      action: 'explain_eligibility',
      prompt: `Explain why my status is ${found.elig.state} for ${found.opp.title} and what to fix first.`,
      language,
      opportunity: found.opp,
      eligibility: found.elig,
    });
    setAiNotes((prev) => ({ ...prev, [oppId]: res.reply }));
    setAiLoadingId(null);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <h1 className="op-page-title mb-1">3-State Deterministic Eligibility Checker</h1>
          <p className="small op-text-beige mb-0">
            Missing profile data results in “Potentially Eligible” rather than false claims.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {(['all', 'eligible', 'potentially_eligible', 'not_eligible'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterState(st)}
              className={`btn btn-sm text-capitalize ${filterState === st ? 'btn-op-primary' : 'btn-op-outline'}`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="small op-text-muted">Evaluating opportunities...</div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {evaluated.map(({ opp, elig }) => (
            <div key={opp.id} className="op-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <Link to={`/dashboard/opportunities/${opp.id}`} className="text-decoration-none op-heading fs-5 fw-bold op-text-cream">
                    {opp.title}
                  </Link>
                  <div className="small op-text-muted">{opp.organization}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="small fw-semibold op-text-cream">{elig.matchScore}% Match</span>
                  <EligibilityBadge state={elig.state} lang={language} />
                </div>
              </div>

              <div className="row g-3 small mb-3">
                <div className="col-md-4">
                  <div className="op-surface-2 p-3 h-100">
                    <div className="fw-bold text-success mb-2">
                      <i className="bi bi-check-circle-fill me-1" /> Satisfied ({elig.metConditions.length})
                    </div>
                    <ul className="list-unstyled op-text-cream mb-0 d-flex flex-column gap-1">
                      {elig.metConditions.map((c) => <li key={c}>• {c}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="op-surface-2 p-3 h-100">
                    <div className="fw-bold op-text-orange mb-2">
                      <i className="bi bi-question-circle-fill me-1" /> Uncertain / Missing ({elig.uncertainConditions.length})
                    </div>
                    <ul className="list-unstyled op-text-beige mb-0 d-flex flex-column gap-1">
                      {elig.uncertainConditions.length === 0 ? <li>• None</li> : elig.uncertainConditions.map((c) => <li key={c}>• {c}</li>)}
                    </ul>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="op-surface-2 p-3 h-100">
                    <div className="fw-bold text-danger mb-2">
                      <i className="bi bi-x-circle-fill me-1" /> Not Met ({elig.failedConditions.length})
                    </div>
                    <ul className="list-unstyled op-text-beige mb-0 d-flex flex-column gap-1">
                      {elig.failedConditions.length === 0 ? <li>• None</li> : elig.failedConditions.map((c) => <li key={c}>• {c}</li>)}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-3">
                <button
                  type="button"
                  onClick={() => explainOne(opp.id)}
                  disabled={aiLoadingId === opp.id}
                  className="btn btn-op-secondary btn-sm"
                >
                  <i className="bi bi-stars me-1 op-text-pink" />
                  {aiLoadingId === opp.id ? 'Explaining...' : 'AI Plain-Language Explanation'}
                </button>
                <Link to={`/dashboard/opportunities/${opp.id}`} className="text-decoration-none small fw-semibold op-text-pink">
                  What you should do next →
                </Link>
              </div>

              {aiNotes[opp.id] && (
                <div className="op-surface-2 p-3 mt-3 small op-text-cream" style={{ whiteSpace: 'pre-wrap' }}>
                  {aiNotes[opp.id]}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
