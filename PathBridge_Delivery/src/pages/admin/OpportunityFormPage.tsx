import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { VerificationStatus } from '../../types/database';

export function OpportunityFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [categorySlug, setCategorySlug] = useState('scholarship');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('');
  const [location, setLocation] = useState('All India');
  const [mode, setMode] = useState<'online' | 'remote' | 'hybrid' | 'onsite'>('online');
  const [deadline, setDeadline] = useState('');
  const [isRolling, setIsRolling] = useState(true);
  const [officialUrl, setOfficialUrl] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [minPercentage, setMinPercentage] = useState('');
  const [maxIncomeLpa, setMaxIncomeLpa] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [docsText, setDocsText] = useState('marksheet_12, income_certificate, bonafide');
  const [stepsText, setStepsText] = useState('Register on official portal\nUpload required documents\nSubmit application');
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('pending_review');
  const [isPublished, setIsPublished] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('opportunities')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data }) => {
        if (!data) return;
        setTitle(data.title);
        setOrganization(data.organization);
        setCategorySlug(data.category_slug);
        setDescription(data.description);
        setBenefits(data.benefits);
        setLocation(data.location);
        setMode(data.mode);
        setDeadline(data.deadline ?? '');
        setIsRolling(data.is_rolling);
        setOfficialUrl(data.official_url);
        setSourceUrl(data.source_url);
        setMinPercentage(data.min_percentage?.toString() ?? '');
        setMaxIncomeLpa(data.max_income_lpa?.toString() ?? '');
        setSkillsText((data.required_skills ?? []).join(', '));
        setDocsText((data.required_documents ?? []).join(', '));
        setStepsText((data.application_steps ?? []).join('\n'));
        setVerificationStatus(data.verification_status);
        setIsPublished(data.is_published);
      });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title,
      organization,
      category_slug: categorySlug,
      description,
      benefits,
      location,
      mode,
      deadline: isRolling || !deadline ? null : deadline,
      is_rolling: isRolling,
      official_url: officialUrl,
      source_url: sourceUrl || officialUrl,
      min_percentage: minPercentage ? Number(minPercentage) : null,
      max_income_lpa: maxIncomeLpa ? Number(maxIncomeLpa) : null,
      required_skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
      required_documents: docsText.split(',').map((s) => s.trim()).filter(Boolean),
      application_steps: stepsText.split('\n').map((s) => s.trim()).filter(Boolean),
      verification_status: verificationStatus,
      is_published: isPublished && verificationStatus === 'verified',
      created_by: user?.id ?? null,
    };

    const { error: dbErr } = isEdit
      ? await supabase.from('opportunities').update(payload).eq('id', id!)
      : await supabase.from('opportunities').insert(payload);

    setSaving(false);
    if (dbErr) {
      setError(dbErr.message);
      return;
    }
    navigate('/admin/opportunities');
  };

  return (
    <div style={{ maxWidth: '780px' }} className="d-flex flex-column gap-4">
      <h1 className="op-page-title mb-0">{isEdit ? 'Edit Opportunity' : 'Add Official Opportunity'}</h1>

      {error && <div className="alert alert-danger py-2 px-3 small mb-0">{error}</div>}

      <form onSubmit={handleSubmit} className="op-card p-4 d-flex flex-column gap-3">
        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Organization *</label>
            <input required value={organization} onChange={(e) => setOrganization(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Category *</label>
            <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="form-select op-input">
              <option value="scholarship">Scholarship</option>
              <option value="internship">Internship</option>
              <option value="fellowship">Fellowship</option>
              <option value="hackathon">Hackathon</option>
              <option value="skill-course">Skill Course</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as 'online' | 'remote' | 'hybrid' | 'onsite')} className="form-select op-input">
              <option value="online">Online</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
        </div>

        <div>
          <label className="form-label small fw-semibold op-text-cream">Description *</label>
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="form-control op-input" />
        </div>

        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Benefits *</label>
            <input required value={benefits} onChange={(e) => setBenefits(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Location</label>
            <input value={location} onChange={(e) => setLocation(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Official Application URL *</label>
            <input type="url" required value={officialUrl} onChange={(e) => setOfficialUrl(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Official Source URL</label>
            <input type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} className="form-control op-input" />
          </div>
        </div>

        <div className="row g-3">
          <div className="col-sm-4">
            <label className="form-label small fw-semibold op-text-cream">Min Percentage (%)</label>
            <input type="number" value={minPercentage} onChange={(e) => setMinPercentage(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-4">
            <label className="form-label small fw-semibold op-text-cream">Max Income (LPA)</label>
            <input type="number" step="0.5" value={maxIncomeLpa} onChange={(e) => setMaxIncomeLpa(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-4">
            <label className="form-label small fw-semibold op-text-cream">Deadline</label>
            <input type="date" disabled={isRolling} value={deadline} onChange={(e) => setDeadline(e.target.value)} className="form-control op-input" />
            <div className="form-check mt-1">
              <input id="op-rolling" type="checkbox" checked={isRolling} onChange={(e) => setIsRolling(e.target.checked)} className="form-check-input" />
              <label htmlFor="op-rolling" className="form-check-label small op-text-beige">Rolling / Annual cycle</label>
            </div>
          </div>
        </div>

        <div>
          <label className="form-label small fw-semibold op-text-cream">Required Skills (comma-separated)</label>
          <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="form-control op-input" />
        </div>

        <div>
          <label className="form-label small fw-semibold op-text-cream">
            Required Documents (comma-separated: resume, marksheet_12, income_certificate, bonafide, id_card)
          </label>
          <input value={docsText} onChange={(e) => setDocsText(e.target.value)} className="form-control op-input" />
        </div>

        <div>
          <label className="form-label small fw-semibold op-text-cream">Application Steps (one per line)</label>
          <textarea rows={3} value={stepsText} onChange={(e) => setStepsText(e.target.value)} className="form-control op-input" />
        </div>

        <div className="row g-3 align-items-end">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Verification Status</label>
            <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="form-select op-input">
              <option value="pending_review">Pending Review</option>
              <option value="verified">Verified</option>
              <option value="draft">Draft</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div className="col-sm-6">
            <div className="form-check pb-2">
              <input id="op-publish" type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="form-check-input" />
              <label htmlFor="op-publish" className="form-check-label small op-text-beige">
                Publish to Directory (requires Verified status)
              </label>
            </div>
          </div>
        </div>

        <div>
          <button type="submit" disabled={saving} className="btn btn-op-primary">
            {saving ? 'Saving...' : isEdit ? 'Update Opportunity' : 'Save Opportunity'}
          </button>
        </div>
      </form>
    </div>
  );
}
