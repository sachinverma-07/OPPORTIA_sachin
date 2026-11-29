import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { OpportunityReport } from '../../types/database';

export function ManageReportsPage() {
  const [reports, setReports] = useState<OpportunityReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase
      .from('opportunity_reports')
      .select('*, opportunities(title, organization)')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data ?? []).map((r) => ({
          ...r,
          opportunity: (r as unknown as { opportunities: { title: string; organization: string } }).opportunities,
        })) as OpportunityReport[];
        setReports(list);
        setLoading(false);
      });
  }, []);

  const updateReportStatus = async (id: string, status: 'resolved' | 'dismissed') => {
    await supabase.from('opportunity_reports').update({ status }).eq('id', id);
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Flagged Opportunity Reports</h1>
        <p className="small op-text-beige mb-0">Review student-reported outdated links or eligibility changes.</p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="op-card p-5 text-center small op-text-muted">
          No flagged reports at the moment.
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {reports.map((rep) => (
            <div key={rep.id} className="op-card p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <div className="fw-bold small op-text-cream">{rep.opportunity?.title ?? 'Opportunity'}</div>
                <div className="small op-text-beige">{rep.reason}</div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="op-badge op-badge-verified text-capitalize">{rep.status}</span>
                {rep.status === 'open' && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'resolved')}
                      className="btn btn-op-primary btn-sm"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateReportStatus(rep.id, 'dismissed')}
                      className="btn btn-op-outline btn-sm"
                    >
                      Dismiss
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
