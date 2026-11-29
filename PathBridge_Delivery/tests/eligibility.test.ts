import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateEligibility,
  generateRoadmapFromGaps,
  getDeadlineRisk,
  computeProfileCompletion,
} from '../src/lib/eligibility.ts';
import type { Opportunity, Profile, StudentDocument } from '../src/types/database.ts';

const baseOpp: Opportunity = {
  id: 'opp-1',
  title: 'AICTE Tech Internship',
  title_hi: null,
  organization: 'AICTE',
  category_slug: 'internship',
  description: 'Software development internship',
  description_hi: null,
  benefits: '₹10,000/month',
  location: 'Remote',
  mode: 'remote',
  deadline: null,
  is_rolling: true,
  official_url: 'https://internship.aicte-india.org/',
  source_url: 'https://internship.aicte-india.org/about',
  last_verified_at: new Date().toISOString(),
  verification_status: 'verified',
  verified_by: null,
  is_published: true,
  eligible_education_levels: ['undergraduate'],
  eligible_years: [2, 3],
  min_percentage: 60,
  max_income_lpa: 8.0,
  eligible_categories: [],
  eligible_genders: [],
  eligible_states: [],
  required_skills: ['Python', 'SQL'],
  required_documents: ['resume', 'id_card'],
  application_steps: ['Apply online'],
  eligibility_summary: 'UG 2nd/3rd year, >=60%, <=8 LPA',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const baseProfile: Partial<Profile> = {
  full_name: 'Aarav Sharma',
  education_level: 'undergraduate',
  institution: 'Govt Engg College',
  course: 'B.Tech CSE',
  current_year: 2,
  cgpa_or_percentage: 75,
  location_state: 'Rajasthan',
  income_bracket: '2_5l_to_5l',
  skills: ['Python', 'SQL'],
  interests: ['internship'],
  career_goal: 'Software Engineer',
};

const readyDocs: StudentDocument[] = [
  {
    id: 'd1',
    user_id: 'u1',
    doc_type: 'resume',
    title: 'Resume',
    status: 'ready',
    storage_path: null,
    file_name: null,
    file_size: null,
    mime_type: null,
    created_at: '',
    updated_at: '',
  },
  {
    id: 'd2',
    user_id: 'u1',
    doc_type: 'id_card',
    title: 'ID Card',
    status: 'ready',
    storage_path: null,
    file_name: null,
    file_size: null,
    mime_type: null,
    created_at: '',
    updated_at: '',
  },
];

test('returns eligible when all criteria, skills, and documents are satisfied', () => {
  const res = evaluateEligibility(baseProfile, baseOpp, readyDocs);
  assert.equal(res.state, 'eligible');
  assert.equal(res.failedConditions.length, 0);
  assert.equal(res.uncertainConditions.length, 0);
  assert.ok(res.matchScore >= 80);
});

test('returns potentially_eligible when required documents or skills are missing', () => {
  const res = evaluateEligibility({ ...baseProfile, skills: ['Python'] }, baseOpp, []);
  assert.equal(res.state, 'potentially_eligible');
  assert.deepEqual(res.missingSkills, ['SQL']);
  assert.deepEqual(res.missingDocuments, ['resume', 'id_card']);
});

test('returns not_eligible when hard criteria fail (e.g., education level mismatch)', () => {
  const res = evaluateEligibility({ ...baseProfile, education_level: 'school' }, baseOpp, readyDocs);
  assert.equal(res.state, 'not_eligible');
  assert.ok(res.failedConditions.length > 0);
});

test('generates 4-week roadmap from missing skills', () => {
  const roadmap = generateRoadmapFromGaps(['SQL', 'Git'], 'AICTE Tech Internship');
  assert.equal(roadmap.length, 4);
  assert.equal(roadmap[0].week_number, 1);
  assert.equal(roadmap[3].week_number, 4);
});

test('deadline risk handles rolling and submitted states', () => {
  assert.equal(getDeadlineRisk(null, true).risk, 'rolling');
  assert.equal(getDeadlineRisk('2026-12-31', false, 'applied').risk, 'submitted');
});

test('computes profile completion percentage', () => {
  const comp = computeProfileCompletion(baseProfile);
  assert.equal(comp.percentage, 100);
});
