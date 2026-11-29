import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { DOCUMENT_LABELS, evaluateEligibility, generateRoadmapFromGaps } from '../../lib/eligibility';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import type { DocumentType, StudentDocument } from '../../types/database';

export function GapDetectorPage() {
  const { user, profile, language } = useAuth();
  const { opportunities } = useOpportunities();
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;
    supabase
      .from('student_documents')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data }) => setDocuments((data ?? []) as StudentDocument[]));
  }, [user]);

  const targetOpp = opportunities.find((o) => o.id === selectedId) ?? opportunities[0];
  const elig = targetOpp ? evaluateEligibility(profile, targetOpp, documents) : null;

  const handleCreateRoadmap = async () => {
    if (!user || !targetOpp || !elig) return;
    setCreating(true);
    const items = generateRoadmapFromGaps(elig.missingSkills, targetOpp.title);
    await supabase.from('roadmap_tasks').insert(
      items.map((item) => ({
        user_id: user.id,
        target_opportunity_id: targetOpp.id,
        ...item,
      }))
    );
    setCreating(false);
    navigate('/dashboard/roadmap');
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Opportunity Gap Detector</h1>
        <p className="small op-text-beige mb-0">
          Compare your current skills and documents against any verified opportunity and convert gaps into a 30-day plan.
        </p>
      </div>

      <div className="op-card p-4">
        <label className="form-label small fw-semibold op-text-cream">Target Opportunity</label>
        <select
          value={targetOpp?.id ?? ''}
          onChange={(e) => setSelectedId(e.target.value)}
          className="form-select op-input mb-4"
        >
          {opportunities.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title} ({o.category_slug})
            </option>
          ))}
        </select>

        {targetOpp && elig && (
          <div className="row g-3 mb-4">
            <div className="col-md-6">
              <div className="op-surface-2 p-4 h-100">
                <h2 className="op-heading fs-6 fw-bold mb-3">
                  <i className="bi bi-bullseye me-2 op-text-pink" />
                  Missing Skills ({elig.missingSkills.length})
                </h2>
                {elig.missingSkills.length === 0 ? (
                  <p className="small text-success mb-0">
                    <i className="bi bi-check-circle-fill me-1" /> You already have all required skills!
                  </p>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {elig.missingSkills.map((s) => (
                      <span key={s} className="op-badge op-badge-potential">{s}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <div className="op-surface-2 p-4 h-100">
                <h2 className="op-heading fs-6 fw-bold mb-3">
                  <i className="bi bi-exclamation-triangle me-2 op-text-orange" />
                  Missing Documents ({elig.missingDocuments.length})
                </h2>
                {elig.missingDocuments.length === 0 ? (
                  <p className="small text-success mb-0">
                    <i className="bi bi-check-circle-fill me-1" /> All required documents are ready!
                  </p>
                ) : (
                  <ul className="list-unstyled small op-text-cream d-flex flex-column gap-1 mb-0">
                    {(elig.missingDocuments as DocumentType[]).map((doc) => (
                      <li key={doc}>• {DOCUMENT_LABELS[doc]?.[language] ?? doc}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {targetOpp && (
          <div className="d-flex justify-content-end">
            <button
              type="button"
              onClick={handleCreateRoadmap}
              disabled={creating}
              className="btn btn-op-primary"
            >
              <i className="bi bi-map me-2" />
              {creating ? 'Building 30-Day Plan...' : 'Convert Gaps to 30-Day Roadmap'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
