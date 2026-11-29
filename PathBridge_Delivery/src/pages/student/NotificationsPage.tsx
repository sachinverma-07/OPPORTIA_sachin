import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { NotificationItem } from '../../types/database';

export function NotificationsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    setItems((data ?? []) as NotificationItem[]);
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const markAllRead = async () => {
    if (!user) return;
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const markOneRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h1 className="op-page-title mb-1">Notifications</h1>
          <p className="small op-text-beige mb-0">
            Deadline reminders, mentor updates, and verification alerts.
          </p>
        </div>
        {items.some((n) => !n.is_read) && (
          <button type="button" onClick={markAllRead} className="btn btn-op-secondary btn-sm">
            <i className="bi bi-check2-all me-1 op-text-pink" />
            Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="small op-text-muted">Loading notifications...</div>
      ) : items.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-bell fs-2 op-text-muted" />
          <p className="fw-semibold op-text-cream mt-2 mb-1">You are all caught up</p>
          <p className="small op-text-beige mb-0">
            Add a deadline reminder or request mentorship to receive updates here.
          </p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markOneRead(n.id)}
              className="op-card p-3 p-sm-4"
              style={{
                cursor: 'pointer',
                borderColor: n.is_read ? undefined : 'rgba(236, 72, 153, 0.45)',
              }}
            >
              <div className="d-flex justify-content-between align-items-start gap-2">
                <div>
                  <div className="fw-bold small op-text-cream">{n.title}</div>
                  <p className="small op-text-beige mb-0 mt-1">{n.message}</p>
                </div>
                {!n.is_read && (
                  <span
                    className="rounded-circle flex-shrink-0"
                    style={{ width: '10px', height: '10px', backgroundColor: '#EC4899' }}
                  />
                )}
              </div>
              {n.link && (
                <Link to={n.link} className="text-decoration-none small fw-semibold op-text-pink d-inline-block mt-2">
                  Open →
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
