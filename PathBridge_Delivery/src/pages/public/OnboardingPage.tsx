import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { EducationLevel, IncomeBracket } from '../../types/database';

const COMMON_SKILLS = ['Python', 'SQL', 'Git', 'Web Development', 'Data Analysis', 'Research Writing', 'Communication', 'Problem Solving'];
const OPPORTUNITY_INTERESTS = ['scholarship', 'internship', 'fellowship', 'hackathon', 'skill-course'];

export function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(profile?.education_level ?? 'undergraduate');
  const [institution, setInstitution] = useState(profile?.institution ?? '');
  const [course, setCourse] = useState(profile?.course ?? '');
  const [currentYear, setCurrentYear] = useState<number>(profile?.current_year ?? 2);
  const [percentage, setPercentage] = useState<string>(profile?.cgpa_or_percentage?.toString() ?? '');
  const [city, setCity] = useState(profile?.location_city ?? '');
  const [state, setState] = useState(profile?.location_state ?? '');
  const [incomeBracket, setIncomeBracket] = useState<IncomeBracket>(profile?.income_bracket ?? 'prefer_not_to_say');
  const [isFirstGen, setIsFirstGen] = useState(profile?.is_first_gen ?? false);
  const [skills, setSkills] = useState<string[]>(profile?.skills ?? ['Python']);
  const [interests, setInterests] = useState<string[]>(profile?.interests ?? ['scholarship', 'internship']);
  const [careerGoal, setCareerGoal] = useState(profile?.career_goal ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);

    const parsedPct = percentage.trim() ? Number(percentage) : null;

    const { error: updateErr } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        education_level: educationLevel,
        institution: institution.trim() || null,
        course: course.trim() || null,
        current_year: currentYear,
        cgpa_or_percentage: parsedPct,
        location_city: city.trim() || null,
        location_state: state.trim() || null,
        income_bracket: incomeBracket,
        is_first_gen: isFirstGen,
        skills,
        interests,
        career_goal: careerGoal.trim() || null,
        onboarding_completed: true,
      })
      .eq('id', user.id);

    if (updateErr) {
      setSaving(false);
      setError(updateErr.message);
      return;
    }

    if (skills.length > 0) {
      await supabase.from('student_skills').upsert(
        skills.map((skill_name) => ({ user_id: user.id, skill_name, proficiency: 'intermediate' })),
        { onConflict: 'user_id,skill_name' }
      );
    }
    if (interests.length > 0) {
      await supabase.from('student_interests').upsert(
        interests.map((interest_name) => ({ user_id: user.id, interest_name })),
        { onConflict: 'user_id,interest_name' }
      );
    }

    await refreshProfile();
    setSaving(false);
    navigate('/dashboard');
  };

  return (
    <div className="min-vh-100 py-5 px-3 op-page-bg">
      <div className="container" style={{ maxWidth: '720px' }}>
        <div className="op-card p-4 p-sm-5">
          <div className="d-flex align-items-center gap-2 mb-2">
            <i className="bi bi-compass-fill fs-4 op-text-pink" />
            <h1 className="op-heading fs-3 fw-bold mb-0">OPPORTIA Student Onboarding</h1>
          </div>
          <p className="small op-text-beige mb-4">
            Tell us about your academic background so OPPORTIA can compute accurate 3-state eligibility and match scores. You can skip sensitive fields.
          </p>

          {error && (
            <div className="alert alert-danger py-2 px-3 small" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          )}

          <form onSubmit={handleComplete} className="d-flex flex-column gap-3">
            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., Aarav Sharma"
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">Education Level *</label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                  className="form-select op-input"
                >
                  <option value="school">School (Class 9–12)</option>
                  <option value="diploma">Diploma / ITI</option>
                  <option value="undergraduate">Undergraduate (B.Tech / B.Sc / B.A / B.Com)</option>
                  <option value="postgraduate">Postgraduate (M.Tech / M.Sc / MBA)</option>
                  <option value="phd">PhD / Doctoral</option>
                </select>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-8">
                <label className="form-label small fw-semibold op-text-cream">School / College Name</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., Govt. Engineering College, Ajmer"
                />
              </div>
              <div className="col-sm-4">
                <label className="form-label small fw-semibold op-text-cream">Current Year</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={currentYear}
                  onChange={(e) => setCurrentYear(Number(e.target.value))}
                  className="form-control op-input"
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">Course / Stream</label>
                <input
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., B.Tech Computer Science"
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">Latest Academic Score (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., 78.5"
                />
              </div>
            </div>

            <div className="row g-3">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">City / Town</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., Kota"
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="form-control op-input"
                  placeholder="e.g., Rajasthan"
                />
              </div>
            </div>

            <div className="row g-3 align-items-end">
              <div className="col-sm-6">
                <label className="form-label small fw-semibold op-text-cream">
                  Annual Family Income (Optional, Private)
                </label>
                <select
                  value={incomeBracket}
                  onChange={(e) => setIncomeBracket(e.target.value as IncomeBracket)}
                  className="form-select op-input"
                >
                  <option value="prefer_not_to_say">Prefer not to say</option>
                  <option value="below_2_5l">Below ₹2.5 Lakh</option>
                  <option value="2_5l_to_5l">₹2.5 Lakh – ₹5 Lakh</option>
                  <option value="5l_to_8l">₹5 Lakh – ₹8 Lakh</option>
                  <option value="above_8l">Above ₹8 Lakh</option>
                </select>
              </div>
              <div className="col-sm-6">
                <div className="form-check pb-2">
                  <input
                    id="op-first-gen"
                    type="checkbox"
                    checked={isFirstGen}
                    onChange={(e) => setIsFirstGen(e.target.checked)}
                    className="form-check-input"
                  />
                  <label htmlFor="op-first-gen" className="form-check-label small op-text-beige">
                    I am a first-generation college/career learner
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="form-label small fw-semibold op-text-cream">Current Skills</label>
              <div className="d-flex flex-wrap gap-2">
                {COMMON_SKILLS.map((skill) => {
                  const active = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleItem(skills, setSkills, skill)}
                      className={`btn btn-sm ${active ? 'btn-op-primary' : 'btn-op-outline'}`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="form-label small fw-semibold op-text-cream">Opportunities You Want</label>
              <div className="d-flex flex-wrap gap-2">
                {OPPORTUNITY_INTERESTS.map((cat) => {
                  const active = interests.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, cat)}
                      className={`btn btn-sm text-capitalize ${active ? 'btn-op-primary' : 'btn-op-outline'}`}
                    >
                      {cat.replace('-', ' ')}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="form-label small fw-semibold op-text-cream">Primary Career Goal</label>
              <input
                type="text"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
                className="form-control op-input"
                placeholder="e.g., Software Developer Internship & Merit Scholarship"
              />
            </div>

            <button type="submit" disabled={saving} className="btn btn-op-primary w-100 mt-2">
              <i className="bi bi-check-circle me-2" />
              {saving ? 'Saving Profile...' : 'Save Profile & Open Dashboard'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
