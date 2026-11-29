import { useEffect, useState } from 'react';
import { useOpportunities } from '../../hooks/useOpportunities';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';

export function PlatformAnalyticsPage() {
  const { opportunities } = useOpportunities({ includeAllForAdmin: true });
  const [appCounts, setAppCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('applications')
      .select('status')
      .then(({ data }) => {
        const counts: Record<string, number> = {};
        for (const row of data ?? []) {
          counts[row.status] = (counts[row.status] ?? 0) + 1;
        }
        setAppCounts(counts);
      });
  }, []);

  const byCategory: Record<string, number> = {};
  for (const opp of opportunities) {
    byCategory[opp.category_slug] = (byCategory[opp.category_slug] ?? 0) + 1;
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Platform Analytics</h1>
        <p className="small op-text-beige mb-0">
          Real-time breakdown of verified opportunities and student application outcomes.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="op-card p-4 h-100">
            <h2 className="op-heading fs-5 fw-bold mb-3">Opportunities by Category</h2>
            <div className="d-flex flex-column gap-2 small">
              {Object.entries(byCategory).map(([cat, count]) => (
                <div key={cat} className="op-surface-2 px-3 py-2 d-flex justify-content-between">
                  <span className="text-capitalize op-text-cream">{cat.replace('-', ' ')}</span>
                  <strong className="op-text-pink">{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="op-card p-4 h-100">
            <h2 className="op-heading fs-5 fw-bold mb-3">Student Application Funnel</h2>
            <div className="d-flex flex-column gap-2 small">
              {Object.keys(appCounts).length === 0 ? (
                <p className="op-text-muted mb-0">No applications tracked yet.</p>
              ) : (
                Object.entries(appCounts).map(([status, count]) => (
                  <div key={status} className="op-surface-2 px-3 py-2 d-flex justify-content-between">
                    <span className="text-capitalize op-text-cream">{status.replace('_', ' ')}</span>
                    <strong className="op-text-orange">{count}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
