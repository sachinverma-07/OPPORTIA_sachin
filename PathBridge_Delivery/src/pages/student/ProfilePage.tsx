import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import type { EducationLevel, GenderOption, IncomeBracket, SocialCategory } from '../../types/database';

export function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>('undergraduate');
  const [institution, setInstitution] = useState('');
  const [course, setCourse] = useState('');
  const [currentYear, setCurrentYear] = useState(1);
  const [percentage, setPercentage] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [incomeBracket, setIncomeBracket] = useState<IncomeBracket>('prefer_not_to_say');
  const [category, setCategory] = useState<SocialCategory>('prefer_not_to_say');
  const [gender, setGender] = useState<GenderOption>('prefer_not_to_say');
  const [skillsText, setSkillsText] = useState('');
  const [careerGoal, setCareerGoal] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setFullName(profile.full_name ?? '');
    setEducationLevel(profile.education_level ?? 'undergraduate');
    setInstitution(profile.institution ?? '');
    setCourse(profile.course ?? '');
    setCurrentYear(profile.current_year ?? 1);
    setPercentage(profile.cgpa_or_percentage?.toString() ?? '');
    setCity(profile.location_city ?? '');
    setState(profile.location_state ?? '');
    setIncomeBracket(profile.income_bracket ?? 'prefer_not_to_say');
    setCategory(profile.category ?? 'prefer_not_to_say');
    setGender(profile.gender ?? 'prefer_not_to_say');
    setSkillsText((profile.skills ?? []).join(', '));
    setCareerGoal(profile.career_goal ?? '');
    setGithubUrl(profile.github_url ?? '');
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError(null);
    setSavedMsg(null);

    const parsedSkills = skillsText.split(',').map((s) => s.trim()).filter(Boolean);

    const { error: err } = await supabase
      .from('profiles')
      .update({
        full_name: fullName.trim(),
        education_level: educationLevel,
        institution: institution.trim() || null,
        course: course.trim() || null,
        current_year: currentYear,
        cgpa_or_percentage: percentage.trim() ? Number(percentage) : null,
        location_city: city.trim() || null,
        location_state: state.trim() || null,
        income_bracket: incomeBracket,
        category,
        gender,
        skills: parsedSkills,
        career_goal: careerGoal.trim() || null,
        github_url: githubUrl.trim() || null,
        onboarding_completed: true,
      })
      .eq('id', user.id);

    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    await refreshProfile();
    setSavedMsg('Profile updated! Your eligibility & match scores have been recalculated.');
  };

  return (
    <div style={{ maxWidth: '780px' }} className="d-flex flex-column gap-4">
      <div>
        <h1 className="op-page-title mb-1">Student Profile</h1>
        <p className="small op-text-beige mb-0">
          Keep your academic details and skills up to date for accurate deterministic eligibility checks.
        </p>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small mb-0">{error}</div>}
      {savedMsg && <div className="alert alert-success py-2 px-3 small mb-0">{savedMsg}</div>}

      <form onSubmit={handleSave} className="op-card p-4 d-flex flex-column gap-3">
        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Full Name</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Education Level</label>
            <select value={educationLevel} onChange={(e) => setEducationLevel(e.target.value as EducationLevel)} className="form-select op-input">
              <option value="school">School</option>
              <option value="diploma">Diploma</option>
              <option value="undergraduate">Undergraduate</option>
              <option value="postgraduate">Postgraduate</option>
              <option value="phd">PhD</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Institution</label>
            <input type="text" value={institution} onChange={(e) => setInstitution(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Course / Stream</label>
            <input type="text" value={course} onChange={(e) => setCourse(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Current Year</label>
            <input type="number" min={1} max={12} value={currentYear} onChange={(e) => setCurrentYear(Number(e.target.value))} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Percentage / Score (%)</label>
            <input type="number" step="0.1" min={0} max={100} value={percentage} onChange={(e) => setPercentage(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">City</label>
            <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">State</label>
            <input type="text" value={state} onChange={(e) => setState(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Family Income Bracket</label>
            <select value={incomeBracket} onChange={(e) => setIncomeBracket(e.target.value as IncomeBracket)} className="form-select op-input">
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="below_2_5l">Below ₹2.5 Lakh</option>
              <option value="2_5l_to_5l">₹2.5 Lakh – ₹5 Lakh</option>
              <option value="5l_to_8l">₹5 Lakh – ₹8 Lakh</option>
              <option value="above_8l">Above ₹8 Lakh</option>
            </select>
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Category (Optional)</label>
            <select value={category} onChange={(e) => setCategory(e.target.value as SocialCategory)} className="form-select op-input">
              <option value="prefer_not_to_say">Prefer not to say</option>
              <option value="general">General</option>
              <option value="ews">EWS</option>
              <option value="obc">OBC</option>
              <option value="sc">SC</option>
              <option value="st">ST</option>
              <option value="pwd">PwD</option>
            </select>
          </div>
        </div>

        <div>
          <label className="form-label small fw-semibold op-text-cream">Skills (comma-separated, e.g. Python, SQL, Git)</label>
          <input type="text" value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="form-control op-input" />
        </div>

        <div className="row g-3">
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">Career Goal</label>
            <input type="text" value={careerGoal} onChange={(e) => setCareerGoal(e.target.value)} className="form-control op-input" />
          </div>
          <div className="col-sm-6">
            <label className="form-label small fw-semibold op-text-cream">GitHub URL</label>
            <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/username" className="form-control op-input" />
          </div>
        </div>

        <div>
          <button type="submit" disabled={saving} className="btn btn-op-primary">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
