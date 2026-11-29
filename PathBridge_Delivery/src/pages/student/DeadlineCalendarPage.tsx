import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { getDeadlineRisk } from '../../lib/eligibility';
import { DeadlineBadge } from '../../components/ui/Badges';
import type { ApplicationRecord } from '../../types/database';

export function DeadlineCalendarPage() {
  const { user } = useAuth();
  const { opportunities } = useOpportunities();
  const [apps, setApps] = useState<ApplicationRecord[]>([]);
  const [reminderTitle, setReminderTitle] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data }) => setApps((data ?? []) as ApplicationRecord[]));
  }, [user]);

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reminderTitle.trim()) return;
    const { error } = await supabase.from('notifications').insert({
      user_id: user.id,
      title: `Deadline Reminder: ${reminderTitle.trim()}`,
      message: reminderDate
        ? `Target date: ${reminderDate}. Verify official portal before submitting.`
        : 'Custom deadline reminder saved in OPPORTIA.',
      type: 'deadline',
      link: '/dashboard/deadlines',
    });
    if (!error) {
      setReminderMsg('Reminder saved to your Notifications & Deadline Radar.');
      setReminderTitle('');
      setReminderDate('');
    }
  };

  const appByOpp = new Map(apps.map((a) => [a.opportunity_id, a.status]));
  const sorted = [...opportunities].sort((a, b) => {
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Deadline Risk Radar</h1>
        <p className="small op-text-beige mb-0">
          Urgency indicators automatically adjust based on your application status. Add custom reminders below.
        </p>
      </div>

      {/* Custom Reminder Form */}
      <form onSubmit={handleAddReminder} className="op-card p-4">
        <div className="row g-3 align-items-end">
          <div className="col-md-6">
            <label className="form-label small fw-semibold op-text-cream">Custom Reminder Title</label>
            <input
              type="text"
              required
              value={reminderTitle}
              onChange={(e) => setReminderTitle(e.target.value)}
              placeholder="e.g., Upload Income Certificate for NSP CSSS"
              className="form-control op-input"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-semibold op-text-cream">Target Date</label>
            <input
              type="date"
              value={reminderDate}
              onChange={(e) => setReminderDate(e.target.value)}
              className="form-control op-input"
            />
          </div>
          <div className="col-md-3">
            <button type="submit" className="btn btn-op-primary w-100">
              <i className="bi bi-bell-plus me-1" />
              Add Reminder
            </button>
          </div>
        </div>
        {reminderMsg && <div className="small text-success mt-2">{reminderMsg}</div>}
      </form>

      <div className="d-flex flex-column gap-3">
        {sorted.map((opp) => {
          const status = appByOpp.get(opp.id);
          const risk = getDeadlineRisk(opp.deadline, opp.is_rolling, status);
          return (
            <div
              key={opp.id}
              className="op-card p-3 p-sm-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
            >
              <div className="d-flex align-items-start gap-3">
                <div
                  className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{ width: '40px', height: '40px', backgroundColor: '#F0D9B5', color: '#B45309' }}
                >
                  <i className="bi bi-calendar-event" />
                </div>
                <div>
                  <Link
                    to={`/dashboard/opportunities/${opp.id}`}
                    className="text-decoration-none fw-bold op-text-cream"
                  >
                    {opp.title}
                  </Link>
                  <div className="small op-text-muted">
                    {opp.organization} ·{' '}
                    {opp.deadline ? `Deadline: ${opp.deadline}` : 'Annual / Rolling Cycle'}
                  </div>
                </div>
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                {status && (
                  <span className="op-badge op-badge-verified text-capitalize">
                    {status.replace('_', ' ')}
                  </span>
                )}
                <DeadlineBadge risk={risk.risk} label={risk.label} />
                <a
                  href={opp.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-op-outline btn-sm"
                >
                  Verify <i className="bi bi-box-arrow-up-right ms-1" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
