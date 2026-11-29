import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { ApplicationRecord, ApplicationStatus, Opportunity } from '../../types/database';

const KANBAN_COLUMNS: Array<{ key: ApplicationStatus; label: string; accent: string }> = [
  { key: 'interested', label: 'Saved / Interested', accent: '#D5C4AE' },
  { key: 'preparing', label: 'Preparing', accent: '#F4A62A' },
  { key: 'applied', label: 'Submitted', accent: '#EC4899' },
  { key: 'under_review', label: 'Under Review', accent: '#94A3B8' },
  { key: 'shortlisted', label: 'Shortlisted', accent: '#10B981' },
  { key: 'selected', label: 'Selected', accent: '#34D399' },
  { key: 'rejected', label: 'Rejected', accent: '#EF4444' },
];

export function ApplicationTrackerPage() {
  const { user } = useAuth();
  const [apps, setApps] = useState<Array<ApplicationRecord & { opportunities: Opportunity }>>([]);
  const [loading, setLoading] = useState(true);

  const loadApps = async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('applications')
      .select('*, opportunities(*)')
      .eq('user_id', user.id)
      .order('updated_at', { ascending: false });
    setApps((data ?? []) as Array<ApplicationRecord & { opportunities: Opportunity }>);
    setLoading(false);
  };

  useEffect(() => {
    loadApps();
  }, [user]);

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    await supabase
      .from('applications')
      .update({
        status,
        applied_at: status === 'applied' ? new Date().toISOString() : undefined,
      })
      .eq('id', id);
    setApps((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const removeApp = async (id: string) => {
    await supabase.from('applications').delete().eq('id', id);
    setApps((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="op-page-title mb-1">Application Tracker (Kanban)</h1>
        <p className="small op-text-beige mb-0">
          Move applications from Saved & Preparing through Submission and Outcomes.
        </p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading applications...</div>
      ) : apps.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-kanban fs-2 op-text-muted" />
          <p className="fw-semibold op-text-cream mt-2 mb-1">No tracked applications yet</p>
          <p className="small op-text-beige mb-3">
            Open any opportunity and mark it Interested, Preparing, or Applied to track it here.
          </p>
          <Link to="/dashboard/explore" className="btn btn-op-primary btn-sm">
            Browse Opportunities
          </Link>
        </div>
      ) : (
        <div className="d-flex gap-3 overflow-auto pb-3">
          {KANBAN_COLUMNS.map((col) => {
            const colApps = apps.filter((a) => a.status === col.key);
            return (
              <div key={col.key} className="op-kanban-col p-3 flex-shrink-0" style={{ width: '270px' }}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <span className="small fw-bold" style={{ color: col.accent }}>
                    {col.label}
                  </span>
                  <span className="badge rounded-pill" style={{ backgroundColor: '#334155', color: '#F0D9B5' }}>
                    {colApps.length}
                  </span>
                </div>

                <div className="d-flex flex-column gap-2">
                  {colApps.length === 0 ? (
                    <div className="small op-text-muted py-3 text-center">Empty</div>
                  ) : (
                    colApps.map((app) => (
                      <div key={app.id} className="op-surface-2 p-3">
                        <Link
                          to={`/dashboard/opportunities/${app.opportunity_id}`}
                          className="text-decoration-none small fw-bold op-text-cream d-block mb-1"
                        >
                          {app.opportunities?.title ?? 'Opportunity'}
                        </Link>
                        <div className="small op-text-muted mb-2" style={{ fontSize: '11px' }}>
                          {app.opportunities?.organization}
                        </div>
                        <select
                          value={app.status}
                          onChange={(e) => updateStatus(app.id, e.target.value as ApplicationStatus)}
                          className="form-select form-select-sm op-input mb-2"
                          aria-label="Application status"
                        >
                          {KANBAN_COLUMNS.map((st) => (
                            <option key={st.key} value={st.key}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                        <div className="d-flex justify-content-between align-items-center">
                          {app.opportunities?.official_url && (
                            <a
                              href={app.opportunities.official_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="small text-decoration-none op-text-pink"
                              style={{ fontSize: '12px' }}
                            >
                              Portal <i className="bi bi-box-arrow-up-right" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => removeApp(app.id)}
                            className="btn btn-sm text-danger p-0"
                            aria-label="Remove tracked application"
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
