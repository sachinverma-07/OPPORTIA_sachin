import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { Mentor, MentorRequest } from '../../types/database';

export function MentorConnectPage() {
  const { user, profile } = useAuth();
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [requests, setRequests] = useState<MentorRequest[]>([]);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [goalSummary, setGoalSummary] = useState('');
  const [sending, setSending] = useState(false);
  const [sentMsg, setSentMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('mentors')
      .select('*')
      .eq('is_active', true)
      .then(({ data }) => setMentors((data ?? []) as Mentor[]));

    if (user) {
      supabase
        .from('mentor_requests')
        .select('*, mentors(*)')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          const formatted = (data ?? []).map((r) => ({
            ...r,
            mentor: (r as unknown as { mentors: Mentor }).mentors,
          })) as MentorRequest[];
          setRequests(formatted);
        });
    }
  }, [user]);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedMentor) return;
    setSending(true);
    const { data, error } = await supabase
      .from('mentor_requests')
      .insert({
        student_id: user.id,
        mentor_id: selectedMentor.id,
        goal_summary: goalSummary,
      })
      .select('*, mentors(*)')
      .single();
    setSending(false);
    if (!error && data) {
      setRequests((prev) => [
        { ...data, mentor: (data as unknown as { mentors: Mentor }).mentors } as MentorRequest,
        ...prev,
      ]);
      setSentMsg(`Guidance request sent to ${selectedMentor.full_name}!`);
      setGoalSummary('');
      setTimeout(() => {
        setSelectedMentor(null);
        setSentMsg(null);
      }, 1200);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Mentor Matching</h1>
        <p className="small op-text-beige mb-0">
          Connect with mentors matched to your skill gaps and preferred languages.
        </p>
      </div>

      <div className="row g-4">
        {mentors.map((mentor) => {
          const matchesSkill = mentor.expertise.some((exp) =>
            (profile?.skills ?? []).some((s) => s.toLowerCase() === exp.toLowerCase())
          );
          return (
            <div key={mentor.id} className="col-md-6">
              <div className="op-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <h2 className="op-heading fs-5 fw-bold mb-0">{mentor.full_name}</h2>
                      <div className="small op-text-muted">
                        {mentor.role_title} · {mentor.organization}
                      </div>
                    </div>
                    {matchesSkill && <span className="op-badge op-badge-eligible">Skill Match</span>}
                  </div>
                  <p className="small op-text-beige mb-3">{mentor.bio}</p>
                  <div className="d-flex flex-wrap gap-1 mb-3">
                    {mentor.expertise.map((e) => (
                      <span key={e} className="op-badge op-badge-verified">{e}</span>
                    ))}
                  </div>
                </div>
                <div
                  className="d-flex justify-content-between align-items-center pt-3 small op-text-muted"
                  style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}
                >
                  <span>{mentor.languages.join(', ')} · {mentor.availability}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedMentor(mentor)}
                    className="btn btn-op-primary btn-sm"
                  >
                    Request Guidance
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {requests.length > 0 && (
        <div className="op-card p-4">
          <h2 className="op-heading fs-5 fw-bold mb-3">
            <i className="bi bi-people me-2 op-text-pink" />
            My Guidance Requests
          </h2>
          <div className="d-flex flex-column gap-2">
            {requests.map((req) => (
              <div key={req.id} className="op-surface-2 p-3 d-flex justify-content-between align-items-center small">
                <div>
                  <strong className="op-text-cream">{req.mentor?.full_name ?? 'Mentor'}</strong>
                  <div className="op-text-beige">{req.goal_summary}</div>
                </div>
                <span className="op-badge op-badge-potential text-capitalize">{req.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedMentor && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1055 }}
        >
          <div className="op-card p-4 w-100" style={{ maxWidth: '460px' }}>
            <h3 className="op-heading fs-5 fw-bold mb-3">
              Request Guidance from {selectedMentor.full_name}
            </h3>
            {sentMsg ? (
              <div className="text-success small fw-semibold">
                <i className="bi bi-check-circle-fill me-2" />
                {sentMsg}
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="d-flex flex-column gap-3">
                <textarea
                  required
                  rows={4}
                  value={goalSummary}
                  onChange={(e) => setGoalSummary(e.target.value)}
                  placeholder="Describe your target opportunity or skill gap..."
                  className="form-control op-input"
                />
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" onClick={() => setSelectedMentor(null)} className="btn btn-op-outline btn-sm">
                    Cancel
                  </button>
                  <button type="submit" disabled={sending} className="btn btn-op-primary btn-sm">
                    <i className="bi bi-send me-1" />
                    {sending ? 'Sending...' : 'Send Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
