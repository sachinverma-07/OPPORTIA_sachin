import { useOpportunities } from '../../hooks/useOpportunities';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { VerificationStatus } from '../../types/database';

export function VerifyOpportunitiesPage() {
  const { user } = useAuth();
  const { opportunities, loading, refetch } = useOpportunities({ includeAllForAdmin: true });

  const updateVerification = async (id: string, status: VerificationStatus, publish: boolean) => {
    await supabase
      .from('opportunities')
      .update({
        verification_status: status,
        is_published: publish,
        last_verified_at: new Date().toISOString(),
        verified_by: user?.id ?? null,
      })
      .eq('id', id);
    await refetch();
  };

  const queue = opportunities.filter((o) => o.verification_status !== 'verified');

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Opportunity Verification Queue</h1>
        <p className="small op-text-beige mb-0">
          Inspect the official source URL before publishing an opportunity as Verified.
        </p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading verification queue...</div>
      ) : queue.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-patch-check-fill fs-2 text-success" />
          <p className="fw-semibold op-text-cream mt-2 mb-0">All queued opportunities are verified!</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {queue.map((opp) => (
            <div key={opp.id} className="op-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <span className="op-badge op-badge-potential text-capitalize mb-2">
                    {opp.verification_status.replace('_', ' ')}
                  </span>
                  <h2 className="op-heading fs-5 fw-bold mb-0">{opp.title}</h2>
                  <div className="small op-text-muted">{opp.organization}</div>
                </div>
                <a
                  href={opp.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-op-outline btn-sm"
                >
                  Inspect Official Source <i className="bi bi-box-arrow-up-right ms-1" />
                </a>
              </div>

              <p className="small op-text-beige mb-3">{opp.description}</p>

              <div className="d-flex flex-wrap gap-2 pt-3" style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}>
                <button
                  type="button"
                  onClick={() => updateVerification(opp.id, 'verified', true)}
                  className="btn btn-op-primary btn-sm"
                >
                  <i className="bi bi-patch-check me-1" />
                  Approve & Publish Verified
                </button>
                <button
                  type="button"
                  onClick={() => updateVerification(opp.id, 'expired', false)}
                  className="btn btn-op-secondary btn-sm"
                >
                  <i className="bi bi-clock me-1" />
                  Mark Expired
                </button>
                <button
                  type="button"
                  onClick={() => updateVerification(opp.id, 'rejected', false)}
                  className="btn btn-sm btn-outline-danger"
                >
                  <i className="bi bi-x-circle me-1" />
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
