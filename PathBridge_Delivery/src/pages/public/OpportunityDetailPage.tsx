import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Navbar } from '../../components/ui/Navbar';
import { Footer } from '../../components/ui/Footer';
import { EligibilityBadge, VerifiedBadge, DeadlineBadge } from '../../components/ui/Badges';
import {
  DOCUMENT_LABELS,
  evaluateEligibility,
  generateRoadmapFromGaps,
  getDeadlineRisk,
} from '../../lib/eligibility';
import { askPathBridgeAI } from '../../lib/aiClient';
import type { DocumentType, Opportunity, StudentDocument } from '../../types/database';

export function OpportunityDetailPage({ embedded = false }: { embedded?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const { user, profile, language } = useAuth();
  const navigate = useNavigate();

  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [documents, setDocuments] = useState<StudentDocument[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [appStatus, setAppStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Broken or outdated official link');
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      const { data: opp } = await supabase
        .from('opportunities')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      setOpportunity(opp as Opportunity | null);

      if (user) {
        const [{ data: docs }, { data: saved }, { data: app }] = await Promise.all([
          supabase.from('student_documents').select('*').eq('user_id', user.id),
          supabase
            .from('saved_opportunities')
            .select('id')
            .eq('user_id', user.id)
            .eq('opportunity_id', id)
            .maybeSingle(),
          supabase
            .from('applications')
            .select('status')
            .eq('user_id', user.id)
            .eq('opportunity_id', id)
            .maybeSingle(),
        ]);
        setDocuments((docs ?? []) as StudentDocument[]);
        setIsSaved(Boolean(saved));
        setAppStatus(app?.status ?? null);
      }
      setLoading(false);
    };

    load();
  }, [id, user]);

  const handleToggleSave = async () => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    if (isSaved) {
      await supabase
        .from('saved_opportunities')
        .delete()
        .eq('user_id', user.id)
        .eq('opportunity_id', opportunity.id);
      setIsSaved(false);
    } else {
      await supabase
        .from('saved_opportunities')
        .insert({ user_id: user.id, opportunity_id: opportunity.id });
      setIsSaved(true);
    }
  };

  const handleTrackStatus = async (status: string) => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    const { error } = await supabase.from('applications').upsert(
      {
        user_id: user.id,
        opportunity_id: opportunity.id,
        status,
        applied_at: status === 'applied' ? new Date().toISOString() : null,
      },
      { onConflict: 'user_id,opportunity_id' }
    );
    if (!error) {
      setAppStatus(status);
      setActionMsg(`Application moved to "${status.replace('_', ' ')}".`);
    }
  };

  const handleExplainWithAI = async () => {
    if (!opportunity) return;
    setAiLoading(true);
    const elig = evaluateEligibility(profile, opportunity, documents);
    const res = await askPathBridgeAI({
      action: 'explain_eligibility',
      prompt: `Explain my eligibility, missing documents, and next application steps for ${opportunity.title}.`,
      language,
      opportunity,
      eligibility: elig,
    });
    setAiExplanation(res.reply);
    setAiLoading(false);
  };

  const handleGenerateRoadmap = async () => {
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    const elig = evaluateEligibility(profile, opportunity, documents);
    const tasks = generateRoadmapFromGaps(elig.missingSkills, opportunity.title);
    await supabase.from('roadmap_tasks').insert(
      tasks.map((t) => ({
        user_id: user.id,
        target_opportunity_id: opportunity.id,
        ...t,
      }))
    );
    setActionMsg('30-Day Roadmap generated! Open the 30-Day Roadmap tab to track your tasks.');
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !opportunity) {
      navigate('/login');
      return;
    }
    await supabase.from('opportunity_reports').insert({
      opportunity_id: opportunity.id,
      reporter_id: user.id,
      reason: reportReason,
    });
    setReportMsg('Thank you! Admin team notified to re-verify this opportunity.');
    setTimeout(() => {
      setReportOpen(false);
      setReportMsg(null);
    }, 1500);
  };

  if (loading) {
    return <div className="p-5 text-center small op-text-muted">Loading opportunity details...</div>;
  }

  if (!opportunity) {
    return (
      <div className="p-5 text-center">
        <p className="fw-semibold op-text-cream">Opportunity not found.</p>
        <Link to="/explore" className="btn btn-op-outline btn-sm mt-2">
          ← Back to Explore
        </Link>
      </div>
    );
  }

  const eligibility = evaluateEligibility(profile, opportunity, documents);
  const deadlineInfo = getDeadlineRisk(opportunity.deadline, opportunity.is_rolling);
  const title = language === 'hi' && opportunity.title_hi ? opportunity.title_hi : opportunity.title;
  const desc =
    language === 'hi' && opportunity.description_hi
      ? opportunity.description_hi
      : opportunity.description;

  const body = (
    <div className={embedded ? '' : 'container-xl py-4 flex-grow-1'}>
      <Link
        to={embedded ? '/dashboard/explore' : '/explore'}
        className="text-decoration-none small op-text-beige d-inline-flex align-items-center gap-1 mb-3"
      >
        <i className="bi bi-arrow-left" />
        Back to Opportunities
      </Link>

      {actionMsg && (
        <div className="alert alert-success py-2 px-3 small" role="alert">
          {actionMsg}
        </div>
      )}

      {/* Header Card */}
      <div className="op-card p-4 p-sm-5 mb-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span className="op-badge op-badge-pink text-uppercase">{opportunity.category_slug}</span>
            {opportunity.verification_status === 'verified' && (
              <VerifiedBadge lastVerifiedAt={opportunity.last_verified_at} lang={language} />
            )}
            <DeadlineBadge risk={deadlineInfo.risk} label={deadlineInfo.label} />
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`btn btn-sm ${isSaved ? 'btn-op-primary' : 'btn-op-outline'}`}
            >
              <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'} me-1`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="btn btn-op-outline btn-sm"
            >
              <i className="bi bi-flag me-1" />
              Report
            </button>
          </div>
        </div>

        <h1 className="op-page-title mb-1">{title}</h1>
        <p className="small op-text-muted mb-3">{opportunity.organization}</p>
        <p className="op-text-beige mb-4">{desc}</p>

        <div className="row g-3 op-surface-2 p-3 mb-4">
          <div className="col-md-4">
            <div className="small op-text-muted">Benefits</div>
            <div className="small fw-semibold op-text-cream mt-1">{opportunity.benefits}</div>
          </div>
          <div className="col-md-4">
            <div className="small op-text-muted">Official Source</div>
            <a
              href={opportunity.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="small fw-semibold op-text-orange text-decoration-none d-inline-block mt-1"
            >
              View Source Page <i className="bi bi-box-arrow-up-right ms-1" />
            </a>
          </div>
          <div className="col-md-4">
            <div className="small op-text-muted">Application Action</div>
            <a
              href={opportunity.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-op-primary btn-sm mt-1"
            >
              Apply on Official Portal <i className="bi bi-box-arrow-up-right ms-1" />
            </a>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 pt-3" style={{ borderTop: '1px solid rgba(213, 196, 174, 0.14)' }}>
          <span className="small fw-semibold op-text-muted me-2">Track Status:</span>
          {(['interested', 'preparing', 'applied'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleTrackStatus(st)}
              className={`btn btn-sm text-capitalize ${appStatus === st ? 'btn-op-primary' : 'btn-op-outline'}`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Deterministic Eligibility + Documents */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="op-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h2 className="op-heading fs-5 fw-bold mb-0">Deterministic Eligibility Check</h2>
              <EligibilityBadge state={eligibility.state} lang={language} />
            </div>
            <p className="small op-text-muted mb-3">
              Match Score: <strong className="op-text-cream">{eligibility.matchScore}%</strong> · Apply Confidence:{' '}
              <strong className="op-text-cream">{eligibility.applyConfidenceScore}%</strong>
            </p>

            {!user && (
              <div className="op-surface-2 p-3 small op-text-orange mb-3">
                <Link to="/signup" className="fw-semibold op-text-pink">Sign up / Log in</Link> to compare against your profile.
              </div>
            )}

            <div className="d-flex flex-column gap-2 small mb-4">
              {eligibility.metConditions.map((c) => (
                <div key={c} className="text-success d-flex align-items-start gap-2">
                  <i className="bi bi-check-circle-fill mt-1" />
                  <span>{c}</span>
                </div>
              ))}
              {eligibility.uncertainConditions.map((c) => (
                <div key={c} className="op-text-orange d-flex align-items-start gap-2">
                  <i className="bi bi-exclamation-triangle-fill mt-1" />
                  <span>{c}</span>
                </div>
              ))}
              {eligibility.failedConditions.map((c) => (
                <div key={c} className="text-danger d-flex align-items-start gap-2">
                  <i className="bi bi-x-circle-fill mt-1" />
                  <span>{c}</span>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExplainWithAI}
                disabled={aiLoading}
                className="btn btn-op-secondary btn-sm"
              >
                <i className="bi bi-stars me-1 op-text-pink" />
                {aiLoading ? 'Explaining...' : 'Explain with OPPORTIA AI'}
              </button>
              {eligibility.missingSkills.length > 0 && (
                <button
                  type="button"
                  onClick={handleGenerateRoadmap}
                  className="btn btn-op-outline btn-sm"
                >
                  <i className="bi bi-map me-1 op-text-orange" />
                  Generate 30-Day Roadmap
                </button>
              )}
            </div>

            {aiExplanation && (
              <div className="op-surface-2 p-3 mt-3 small op-text-cream" style={{ whiteSpace: 'pre-wrap' }}>
                {aiExplanation}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="op-card p-4 h-100">
            <h2 className="op-heading fs-5 fw-bold mb-3">
              <i className="bi bi-clipboard-check me-2 op-text-pink" />
              Required Documents & Steps
            </h2>

            <h3 className="small fw-bold text-uppercase op-text-muted mb-2">Document Readiness</h3>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-4 small">
              {(opportunity.required_documents as DocumentType[]).map((doc) => {
                const isReady = !eligibility.missingDocuments.includes(doc);
                return (
                  <li key={doc} className="op-surface-2 px-3 py-2 d-flex justify-content-between">
                    <span className="op-text-cream">{DOCUMENT_LABELS[doc]?.[language] ?? doc}</span>
                    <span className={isReady ? 'text-success fw-semibold' : 'op-text-orange fw-semibold'}>
                      {isReady ? 'Ready' : 'Missing'}
                    </span>
                  </li>
                );
              })}
            </ul>

            <h3 className="small fw-bold text-uppercase op-text-muted mb-2">Application Steps</h3>
            <ol className="small op-text-beige ps-3 d-flex flex-column gap-1 mb-0">
              {opportunity.application_steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <p className="small op-text-muted mt-4">
        <i className="bi bi-info-circle me-1" />
        Always verify final deadlines and eligibility rules on the official website before applying.
      </p>

      {/* Report Modal */}
      {reportOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1055 }}
        >
          <div className="op-card p-4 w-100" style={{ maxWidth: '420px' }}>
            <h3 className="op-heading fs-5 fw-bold mb-1">Report Opportunity Issue</h3>
            <p className="small op-text-beige mb-3">
              Flag broken official links or changed eligibility for admin review.
            </p>
            {reportMsg ? (
              <p className="small text-success fw-semibold">{reportMsg}</p>
            ) : (
              <form onSubmit={handleReport} className="d-flex flex-column gap-3">
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="form-select op-input"
                >
                  <option>Broken or outdated official link</option>
                  <option>Deadline has passed</option>
                  <option>Incorrect eligibility criteria</option>
                  <option>Duplicate or misleading listing</option>
                </select>
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" onClick={() => setReportOpen(false)} className="btn btn-op-outline btn-sm">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-op-primary btn-sm">
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) return body;

  return (
    <div className="d-flex flex-column min-vh-100 op-page-bg">
      <Navbar />
      {body}
      <Footer />
    </div>
  );
}
