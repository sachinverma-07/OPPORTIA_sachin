import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { Mentor } from '../../types/database';

export function MentorManagementPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [expertiseText, setExpertiseText] = useState('Python, SQL, Career Guidance');
  const [bio, setBio] = useState('');

  const loadMentors = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('mentors')
      .select('*')
      .order('created_at', { ascending: false });
    setMentors((data ?? []) as Mentor[]);
    setLoading(false);
  };

  useEffect(() => {
    loadMentors();
  }, []);

  const handleAddMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('mentors').insert({
      full_name: fullName,
      role_title: roleTitle,
      organization,
      expertise: expertiseText.split(',').map((s) => s.trim()).filter(Boolean),
      bio,
      is_active: true,
    });
    if (!error) {
      setFullName('');
      setRoleTitle('');
      setOrganization('');
      setBio('');
      loadMentors();
    }
  };

  const toggleActive = async (mentor: Mentor) => {
    await supabase.from('mentors').update({ is_active: !mentor.is_active }).eq('id', mentor.id);
    setMentors((prev) =>
      prev.map((m) => (m.id === mentor.id ? { ...m, is_active: !m.is_active } : m))
    );
  };

  const removeMentor = async (id: string) => {
    await supabase.from('mentors').delete().eq('id', id);
    setMentors((prev) => prev.filter((m) => m.id !== id));
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Mentor Management</h1>
        <p className="small op-text-beige mb-0">
          Add, activate, or manage mentors available in Mentor Connect.
        </p>
      </div>

      <form onSubmit={handleAddMentor} className="op-card p-4">
        <div className="row g-3 mb-3">
          <div className="col-sm-6">
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Mentor Full Name" className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <input required value={roleTitle} onChange={(e) => setRoleTitle(e.target.value)} placeholder="Role Title (e.g., Senior Engineer)" className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <input required value={organization} onChange={(e) => setOrganization(e.target.value)} placeholder="Organization" className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <input value={expertiseText} onChange={(e) => setExpertiseText(e.target.value)} placeholder="Expertise (comma-separated)" className="form-control op-input" />
          </div>
          <div className="col-12">
            <textarea required rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Short mentor bio..." className="form-control op-input" />
          </div>
        </div>
        <button type="submit" className="btn btn-op-primary btn-sm">
          <i className="bi bi-person-plus me-1" />
          Add Mentor
        </button>
      </form>

      {loading ? (
        <div className="small op-text-muted">Loading mentors...</div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {mentors.map((m) => (
            <div key={m.id} className="op-card p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <div className="fw-bold small op-text-cream">{m.full_name}</div>
                <div className="small op-text-muted">{m.role_title} · {m.organization}</div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(m)}
                  className={`btn btn-sm ${m.is_active ? 'btn-op-secondary' : 'btn-op-outline'}`}
                >
                  {m.is_active ? 'Active' : 'Inactive'}
                </button>
                <button
                  type="button"
                  onClick={() => removeMentor(m.id)}
                  className="btn btn-sm btn-outline-danger"
                  aria-label="Delete mentor"
                >
                  <i className="bi bi-trash" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
