import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { Profile } from '../../types/database';

export function ManageStudentsPage() {
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setStudents((data ?? []) as Profile[]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Manage Students</h1>
        <p className="small op-text-beige mb-0">
          View student profile readiness (private documents remain strictly hidden by RLS).
        </p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading students...</div>
      ) : (
        <div className="op-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Education</th>
                  <th>Location</th>
                  <th>Onboarding</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="fw-semibold op-text-cream">{s.full_name || 'Unnamed'}</div>
                      <div className="op-text-muted" style={{ fontSize: '12px' }}>{s.email}</div>
                    </td>
                    <td className="text-capitalize">
                      {s.education_level ?? '—'} {s.course ? `· ${s.course}` : ''}
                    </td>
                    <td>{[s.location_city, s.location_state].filter(Boolean).join(', ') || '—'}</td>
                    <td>
                      <span className={`op-badge ${s.onboarding_completed ? 'op-badge-eligible' : 'op-badge-potential'}`}>
                        {s.onboarding_completed ? 'Completed' : 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
