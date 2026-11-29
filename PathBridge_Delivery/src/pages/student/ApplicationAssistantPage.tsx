import { useState } from 'react';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { askPathBridgeAI } from '../../lib/aiClient';
import { DOCUMENT_LABELS } from '../../lib/eligibility';
import type { DocumentType } from '../../types/database';

export function ApplicationAssistantPage() {
  const { language } = useAuth();
  const { opportunities } = useOpportunities();
  const [selectedId, setSelectedId] = useState<string>('');
  const [draftPrompt, setDraftPrompt] = useState(
    'Help me draft a concise, honest Statement of Purpose / Motivation answer based on my profile.'
  );
  const [draftOutput, setDraftOutput] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selectedOpp = opportunities.find((o) => o.id === selectedId) ?? opportunities[0];

  const handleGenerateDraft = async () => {
    if (!selectedOpp) return;
    setLoading(true);
    const res = await askPathBridgeAI({
      action: 'application_draft',
      prompt: `${draftPrompt} Target opportunity: ${selectedOpp.title} (${selectedOpp.organization}).`,
      language,
      opportunity: selectedOpp,
    });
    setDraftOutput(res.reply);
    setLoading(false);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Application Assistant</h1>
        <p className="small op-text-beige mb-0">
          Step-by-step instructions, required documents, and responsible AI drafting support.
        </p>
      </div>

      <div className="op-card p-4">
        <label className="form-label small fw-semibold op-text-cream">Select Opportunity</label>
        <select
          value={selectedOpp?.id ?? ''}
          onChange={(e) => setSelectedId(e.target.value)}
          className="form-select op-input mb-4"
        >
          {opportunities.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title} — {o.organization}
            </option>
          ))}
        </select>

        {selectedOpp && (
          <div className="row g-4">
            <div className="col-md-6">
              <h2 className="op-heading fs-5 fw-bold mb-3">
                <i className="bi bi-list-check me-2 op-text-pink" />
                Step-by-Step Checklist
              </h2>
              <ol className="small op-text-beige ps-3 d-flex flex-column gap-2 mb-4">
                {selectedOpp.application_steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <h3 className="small fw-bold text-uppercase op-text-muted mb-2">Required Documents</h3>
              <ul className="list-unstyled small op-text-cream d-flex flex-column gap-1 mb-0">
                {(selectedOpp.required_documents as DocumentType[]).map((d) => (
                  <li key={d}>• {DOCUMENT_LABELS[d]?.[language] ?? d}</li>
                ))}
              </ul>
            </div>

            <div className="col-md-6">
              <h2 className="op-heading fs-5 fw-bold mb-3">
                <i className="bi bi-stars me-2 op-text-orange" />
                AI Response & SOP Helper
              </h2>
              <textarea
                rows={3}
                value={draftPrompt}
                onChange={(e) => setDraftPrompt(e.target.value)}
                className="form-control op-input mb-2"
              />
              <button
                type="button"
                onClick={handleGenerateDraft}
                disabled={loading}
                className="btn btn-op-primary btn-sm"
              >
                {loading ? 'Drafting...' : 'Generate Draft Outline'}
              </button>

              <div className="op-surface-2 p-2 px-3 mt-3 small op-text-orange">
                <i className="bi bi-exclamation-triangle me-1" />
                Always review and personalize AI-assisted drafts before submitting.
              </div>

              {draftOutput && (
                <div className="op-surface-2 p-3 mt-3 small op-text-cream" style={{ whiteSpace: 'pre-wrap' }}>
                  {draftOutput}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
