import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { UserRoleType } from '../../types/database';

interface UserRoleRow {
  user_id: string;
  role: UserRoleType;
  profiles?: { full_name: string; email: string } | null;
}

export function UserManagementPage() {
  const [rows, setRows] = useState<UserRoleRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRoles = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data: roleRows } = await supabase.from('user_roles').select('user_id, role');
    const { data: profs } = await supabase.from('profiles').select('id, full_name, email');
    const profMap = new Map((profs ?? []).map((p) => [p.id, p]));
    setRows(
      (roleRows ?? []).map((r) => ({
        user_id: r.user_id,
        role: r.role as UserRoleType,
        profiles: profMap.get(r.user_id) ?? null,
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const updateRole = async (userId: string, role: UserRoleType) => {
    await supabase.from('user_roles').update({ role }).eq('user_id', userId);
    setRows((prev) => prev.map((r) => (r.user_id === userId ? { ...r, role } : r)));
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">User Role Management</h1>
        <p className="small op-text-beige mb-0">Assign Student, Mentor, or Admin permissions.</p>
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading users...</div>
      ) : (
        <div className="op-card overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.user_id}>
                    <td>
                      <div className="fw-semibold op-text-cream">{r.profiles?.full_name || 'User'}</div>
                      <div className="op-text-muted" style={{ fontSize: '12px' }}>{r.profiles?.email ?? r.user_id}</div>
                    </td>
                    <td>
                      <select
                        value={r.role}
                        onChange={(e) => updateRole(r.user_id, e.target.value as UserRoleType)}
                        className="form-select form-select-sm op-input"
                        style={{ width: '140px' }}
                      >
                        <option value="student">Student</option>
                        <option value="mentor">Mentor</option>
                        <option value="admin">Admin</option>
                      </select>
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
