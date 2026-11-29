import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { generateRoadmapFromGaps } from '../../lib/eligibility';
import type { RoadmapTask } from '../../types/database';

export function SkillRoadmapPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<RoadmapTask[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = async () => {
    if (!user || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('roadmap_tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('week_number', { ascending: true });
    setTasks((data ?? []) as RoadmapTask[]);
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, [user]);

  const toggleTask = async (task: RoadmapTask) => {
    const next = !task.is_completed;
    await supabase.from('roadmap_tasks').update({ is_completed: next }).eq('id', task.id);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, is_completed: next } : t)));
  };

  const deleteTask = async (id: string) => {
    await supabase.from('roadmap_tasks').delete().eq('id', id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const createStarterPlan = async () => {
    if (!user) return;
    const starter = generateRoadmapFromGaps(['Python', 'SQL', 'Git'], 'Tech Internships');
    await supabase.from('roadmap_tasks').insert(starter.map((s) => ({ user_id: user.id, ...s })));
    loadTasks();
  };

  const completedCount = tasks.filter((t) => t.is_completed).length;
  const pct = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
        <div>
          <h1 className="op-page-title mb-1">Personalized 30-Day Roadmap</h1>
          <p className="small op-text-beige mb-0">
            Weekly milestones turning skill gaps into demonstrable progress.
          </p>
        </div>
        <button type="button" onClick={createStarterPlan} className="btn btn-op-primary btn-sm">
          <i className="bi bi-plus-lg me-1" />
          Generate 4-Week Starter Plan
        </button>
      </div>

      {tasks.length > 0 && (
        <div className="op-card p-3">
          <div className="d-flex justify-content-between small fw-semibold op-text-cream mb-2">
            <span>Roadmap Progress</span>
            <span>
              {completedCount}/{tasks.length} tasks ({pct}%)
            </span>
          </div>
          <div className="progress" style={{ height: '8px', backgroundColor: '#334155' }}>
            <div className="progress-bar" style={{ width: `${pct}%`, backgroundColor: '#EC4899' }} />
          </div>
        </div>
      )}

      {loading ? (
        <div className="small op-text-muted">Loading roadmap...</div>
      ) : tasks.length === 0 ? (
        <div className="op-card p-5 text-center">
          <i className="bi bi-map fs-2 op-text-muted" />
          <p className="fw-semibold op-text-cream mt-2 mb-1">No roadmap tasks yet</p>
          <p className="small op-text-beige mb-0">
            Click “Generate 4-Week Starter Plan” or use Opportunity Gap Detector.
          </p>
        </div>
      ) : (
        <div className="row g-4">
          {[1, 2, 3, 4].map((week) => {
            const weekTasks = tasks.filter((t) => t.week_number === week);
            return (
              <div key={week} className="col-md-6">
                <div className="op-card p-4 h-100">
                  <div className="small fw-bold text-uppercase op-text-orange mb-3">Week {week}</div>
                  <div className="d-flex flex-column gap-2">
                    {weekTasks.length === 0 ? (
                      <p className="small op-text-muted mb-0">No tasks scheduled for Week {week}.</p>
                    ) : (
                      weekTasks.map((task) => (
                        <div key={task.id} className="op-surface-2 p-3 d-flex justify-content-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleTask(task)}
                            className="btn btn-link p-0 text-start text-decoration-none d-flex align-items-start gap-2"
                          >
                            <i
                              className={`bi ${
                                task.is_completed
                                  ? 'bi-check-circle-fill text-success'
                                  : 'bi-circle op-text-muted'
                              } mt-1`}
                            />
                            <div>
                              <div
                                className={`small fw-semibold ${
                                  task.is_completed ? 'text-decoration-line-through op-text-muted' : 'op-text-cream'
                                }`}
                              >
                                {task.title}
                              </div>
                              {task.description && (
                                <div className="small op-text-beige" style={{ fontSize: '12px' }}>
                                  {task.description}
                                </div>
                              )}
                              {task.resource_url && (
                                <a
                                  href={task.resource_url}
                                  target={task.resource_url.startsWith('http') ? '_blank' : undefined}
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="small text-decoration-none op-text-pink"
                                  style={{ fontSize: '11px' }}
                                >
                                  {task.resource_title ?? 'Resource'} <i className="bi bi-box-arrow-up-right" />
                                </a>
                              )}
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            className="btn btn-sm text-danger p-0 align-self-start"
                            aria-label="Delete task"
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
