import type {
  ApplicationStatus,
  DocumentType,
  IncomeBracket,
  Opportunity,
  Profile,
  StudentDocument,
} from '../types/database';

export type EligibilityState = 'eligible' | 'potentially_eligible' | 'not_eligible';

export interface EligibilityResult {
  state: EligibilityState;
  matchScore: number;
  applyConfidenceScore: number;
  metConditions: string[];
  failedConditions: string[];
  uncertainConditions: string[];
  missingSkills: string[];
  missingDocuments: DocumentType[];
  matchReasons: string[];
}

export const DOCUMENT_LABELS: Record<DocumentType, { en: string; hi: string }> = {
  resume: { en: 'Updated Resume / CV', hi: 'अद्यतन रिज्यूमे / सीवी' },
  marksheet_10: { en: 'Class 10 Marksheet', hi: 'कक्षा 10 की अंकतालिका' },
  marksheet_12: { en: 'Class 12 Marksheet', hi: 'कक्षा 12 की अंकतालिका' },
  college_marksheet: { en: 'College Semester Marksheet', hi: 'कॉलेज सेमेस्टर अंकतालिका' },
  income_certificate: { en: 'Family Income Certificate', hi: 'पारिवारिक आय प्रमाण पत्र' },
  caste_certificate: { en: 'Category / Caste Certificate', hi: 'जाति / वर्ग प्रमाण पत्र' },
  bonafide: { en: 'Bonafide Student Certificate', hi: 'बोनाफाइड छात्र प्रमाण पत्र' },
  id_card: { en: 'College / School ID Card', hi: 'कॉलेज / स्कूल पहचान पत्र' },
  lor: { en: 'Letter of Recommendation (LOR)', hi: 'अनुशंसा पत्र (LOR)' },
  other: { en: 'Supporting Document', hi: 'सहायक दस्तावेज़' },
};

function incomeBracketToMaxLpa(bracket: IncomeBracket): number | null {
  switch (bracket) {
    case 'below_2_5l':
      return 2.5;
    case '2_5l_to_5l':
      return 5.0;
    case '5l_to_8l':
      return 8.0;
    case 'above_8l':
      return 20.0;
    default:
      return null;
  }
}

function incomeBracketToMinLpa(bracket: IncomeBracket): number | null {
  switch (bracket) {
    case 'below_2_5l':
      return 0;
    case '2_5l_to_5l':
      return 2.5;
    case '5l_to_8l':
      return 5.0;
    case 'above_8l':
      return 8.01;
    default:
      return null;
  }
}

/**
 * Deterministic 3-state eligibility & explainable match engine.
 * Never fabricates eligibility: missing profile info produces 'potentially_eligible'.
 */
export function evaluateEligibility(
  profile: Partial<Profile> | null | undefined,
  opportunity: Opportunity,
  documents: StudentDocument[] = []
): EligibilityResult {
  const metConditions: string[] = [];
  const failedConditions: string[] = [];
  const uncertainConditions: string[] = [];
  const matchReasons: string[] = [];

  // 1. Education Level check
  if (opportunity.eligible_education_levels.length > 0) {
    if (!profile?.education_level) {
      uncertainConditions.push(
        `Education level not set (requires: ${opportunity.eligible_education_levels.join(', ')})`
      );
    } else if (opportunity.eligible_education_levels.includes(profile.education_level)) {
      metConditions.push(`Education level matches (${profile.education_level})`);
      matchReasons.push(`Matches your ${profile.education_level} level`);
    } else {
      failedConditions.push(
        `Requires ${opportunity.eligible_education_levels.join(' / ')} (yours: ${profile.education_level})`
      );
    }
  } else {
    metConditions.push('Open to all education levels');
  }

  // 2. Academic Year check
  if (opportunity.eligible_years.length > 0) {
    if (!profile?.current_year) {
      uncertainConditions.push(`Current year not set (eligible years: ${opportunity.eligible_years.join(', ')})`);
    } else if (opportunity.eligible_years.includes(profile.current_year)) {
      metConditions.push(`Academic year ${profile.current_year} is eligible`);
    } else {
      failedConditions.push(
        `Eligible for year(s) ${opportunity.eligible_years.join(', ')} (yours: Year ${profile.current_year})`
      );
    }
  }

  // 3. Minimum Percentage / CGPA check
  if (opportunity.min_percentage !== null && opportunity.min_percentage !== undefined) {
    if (profile?.cgpa_or_percentage === null || profile?.cgpa_or_percentage === undefined) {
      uncertainConditions.push(`Academic score not added (requires >= ${opportunity.min_percentage}%)`);
    } else if (profile.cgpa_or_percentage >= opportunity.min_percentage) {
      metConditions.push(`Academic score ${profile.cgpa_or_percentage}% meets >= ${opportunity.min_percentage}%`);
      matchReasons.push('Meets minimum academic score');
    } else {
      failedConditions.push(
        `Requires >= ${opportunity.min_percentage}% (yours: ${profile.cgpa_or_percentage}%)`
      );
    }
  }

  // 4. Family Income check
  if (opportunity.max_income_lpa !== null && opportunity.max_income_lpa !== undefined) {
    const bracket = profile?.income_bracket ?? 'prefer_not_to_say';
    const studentMin = incomeBracketToMinLpa(bracket);
    const studentMax = incomeBracketToMaxLpa(bracket);
    if (studentMin === null || studentMax === null) {
      uncertainConditions.push(`Income bracket not shared (cap: <= ₹${opportunity.max_income_lpa} LPA)`);
    } else if (studentMax <= opportunity.max_income_lpa) {
      metConditions.push(`Family income within <= ₹${opportunity.max_income_lpa} LPA cap`);
      matchReasons.push('Income bracket qualifies');
    } else if (studentMin > opportunity.max_income_lpa) {
      failedConditions.push(`Family income exceeds ₹${opportunity.max_income_lpa} LPA cap`);
    } else {
      uncertainConditions.push(`Income bracket overlaps ₹${opportunity.max_income_lpa} LPA limit — verify exact income`);
    }
  }

  // 5. State / Domicile check
  if (opportunity.eligible_states.length > 0) {
    if (!profile?.location_state) {
      uncertainConditions.push(`State not set (restricted to: ${opportunity.eligible_states.join(', ')})`);
    } else if (
      opportunity.eligible_states.some(
        (s) => s.toLowerCase() === profile.location_state?.toLowerCase()
      )
    ) {
      metConditions.push(`State domicile matches (${profile.location_state})`);
      matchReasons.push(`Available in ${profile.location_state}`);
    } else {
      failedConditions.push(`Restricted to ${opportunity.eligible_states.join(', ')}`);
    }
  }

  // 6. Gender / Category checks (if specified)
  if (opportunity.eligible_genders.length > 0) {
    if (!profile?.gender || profile.gender === 'prefer_not_to_say') {
      uncertainConditions.push(`Gender preference not set (for: ${opportunity.eligible_genders.join(', ')})`);
    } else if (opportunity.eligible_genders.includes(profile.gender)) {
      metConditions.push(`Gender criteria matched`);
    } else {
      failedConditions.push(`Open specifically to ${opportunity.eligible_genders.join(', ')}`);
    }
  }

  // 7. Skills comparison
  const studentSkillsLower = new Set((profile?.skills ?? []).map((s) => s.trim().toLowerCase()));
  const missingSkills = opportunity.required_skills.filter(
    (req) => !studentSkillsLower.has(req.trim().toLowerCase())
  );
  const matchedSkills = opportunity.required_skills.filter((req) =>
    studentSkillsLower.has(req.trim().toLowerCase())
  );

  if (matchedSkills.length > 0) {
    matchReasons.push(`Matches ${matchedSkills.length}/${opportunity.required_skills.length} required skills`);
  }
  if (missingSkills.length > 0) {
    uncertainConditions.push(`Missing skills: ${missingSkills.join(', ')}`);
  }

  // 8. Document readiness check
  const readyDocTypes = new Set(
    documents.filter((d) => d.status === 'ready' || d.status === 'verified').map((d) => d.doc_type)
  );
  const missingDocuments = (opportunity.required_documents as DocumentType[]).filter(
    (doc) => !readyDocTypes.has(doc)
  );
  if (missingDocuments.length > 0) {
    uncertainConditions.push(
      `${missingDocuments.length} required document(s) not marked ready`
    );
  } else if (opportunity.required_documents.length > 0) {
    metConditions.push('All required documents ready');
  }

  // Determine 3-state eligibility
  let state: EligibilityState = 'eligible';
  if (failedConditions.length > 0) {
    state = 'not_eligible';
  } else if (uncertainConditions.length > 0) {
    state = 'potentially_eligible';
  }

  // Deterministic Match Score (0 - 100)
  let score = 50;
  if (failedConditions.length > 0) {
    score = Math.max(10, 35 - failedConditions.length * 10);
  } else {
    score += Math.min(20, metConditions.length * 6);
    if (opportunity.required_skills.length > 0) {
      score += Math.round((matchedSkills.length / opportunity.required_skills.length) * 20);
    } else {
      score += 15;
    }
    const interestsLower = new Set((profile?.interests ?? []).map((i) => i.toLowerCase()));
    if (
      interestsLower.has(opportunity.category_slug) ||
      (profile?.career_goal &&
        opportunity.description.toLowerCase().includes(profile.career_goal.toLowerCase().split(' ')[0] ?? ''))
    ) {
      score += 10;
      matchReasons.push('Aligns with your interests & goals');
    }
  }
  const matchScore = Math.max(5, Math.min(99, score));

  // Apply-Confidence Score (eligibility certainty + document readiness + profile completeness)
  const docReadiness =
    opportunity.required_documents.length === 0
      ? 100
      : Math.round(
          ((opportunity.required_documents.length - missingDocuments.length) /
            opportunity.required_documents.length) *
            100
        );
  const profilePct = computeProfileCompletion(profile).percentage;
  const eligibilityFactor = state === 'eligible' ? 100 : state === 'potentially_eligible' ? 65 : 15;
  const applyConfidenceScore = Math.round(
    eligibilityFactor * 0.45 + docReadiness * 0.35 + profilePct * 0.2
  );

  return {
    state,
    matchScore,
    applyConfidenceScore,
    metConditions,
    failedConditions,
    uncertainConditions,
    missingSkills,
    missingDocuments,
    matchReasons: matchReasons.slice(0, 3),
  };
}

export function computeProfileCompletion(profile: Partial<Profile> | null | undefined): {
  percentage: number;
  missingFields: string[];
} {
  if (!profile) return { percentage: 0, missingFields: ['Full Name', 'Education Level', 'Skills'] };
  const checks: Array<[string, boolean]> = [
    ['Full Name', Boolean(profile.full_name?.trim())],
    ['Education Level', Boolean(profile.education_level)],
    ['Institution', Boolean(profile.institution?.trim())],
    ['Course / Stream', Boolean(profile.course?.trim())],
    ['Academic Score (%)', profile.cgpa_or_percentage !== null && profile.cgpa_or_percentage !== undefined],
    ['Location (State)', Boolean(profile.location_state?.trim())],
    ['Skills', (profile.skills?.length ?? 0) > 0],
    ['Career Goal', Boolean(profile.career_goal?.trim())],
  ];
  const completed = checks.filter(([, ok]) => ok).length;
  const missingFields = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return {
    percentage: Math.round((completed / checks.length) * 100),
    missingFields,
  };
}

export type DeadlineRisk = 'rolling' | 'safe' | 'approaching' | 'urgent' | 'overdue' | 'submitted';

export function getDeadlineRisk(
  deadline: string | null,
  isRolling: boolean,
  appStatus?: ApplicationStatus
): { risk: DeadlineRisk; daysLeft: number | null; label: string } {
  if (appStatus && ['applied', 'under_review', 'shortlisted', 'selected'].includes(appStatus)) {
    return { risk: 'submitted', daysLeft: null, label: 'Submitted' };
  }
  if (isRolling || !deadline) {
    return { risk: 'rolling', daysLeft: null, label: 'Rolling / Annual Cycle' };
  }
  const now = new Date();
  const target = new Date(deadline);
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { risk: 'overdue', daysLeft: diffDays, label: 'Overdue' };
  if (diffDays <= 5) return { risk: 'urgent', daysLeft: diffDays, label: `${diffDays}d left (Urgent)` };
  if (diffDays <= 14) return { risk: 'approaching', daysLeft: diffDays, label: `${diffDays}d left` };
  return { risk: 'safe', daysLeft: diffDays, label: `${diffDays}d left` };
}

export interface GeneratedRoadmapItem {
  week_number: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  resource_title: string;
  resource_url: string;
  skill_tag: string;
}

export function generateRoadmapFromGaps(
  missingSkills: string[],
  targetTitle?: string
): GeneratedRoadmapItem[] {
  const skills = missingSkills.length > 0 ? missingSkills : ['Python', 'SQL', 'Git', 'Portfolio Project'];
  const s1 = skills[0] ?? 'Core Foundations';
  const s2 = skills[1] ?? 'SQL & Problem Solving';
  const s3 = skills[2] ?? 'Git & Portfolio';

  return [
    {
      week_number: 1,
      title: `Learn ${s1} Fundamentals`,
      description: `Complete core syntax, concepts, and 5 beginner exercises in ${s1}.`,
      resource_title: 'SWAYAM / NPTEL Free Courses',
      resource_url: 'https://swayam.gov.in/',
      skill_tag: s1,
    },
    {
      week_number: 2,
      title: `Practice ${s2} & Applied Exercises`,
      description: `Build fluency in ${s2} with structured practice problems and notes.`,
      resource_title: 'NPTEL Technical Certifications',
      resource_url: 'https://nptel.ac.in/',
      skill_tag: s2,
    },
    {
      week_number: 3,
      title: `Build Mini-Project using ${s1} + ${s3}`,
      description: `Create one demonstrable project and push clean README + code to GitHub.`,
      resource_title: 'AICTE Internship Readiness Guide',
      resource_url: 'https://internship.aicte-india.org/',
      skill_tag: s3,
    },
    {
      week_number: 4,
      title: targetTitle
        ? `Finalize Documents & Apply to ${targetTitle}`
        : 'Finalize Resume, Documents & Submit Application',
      description: 'Verify all required certificates in Document Centre and submit before deadline.',
      resource_title: 'PathBridge Document Centre',
      resource_url: '/dashboard/documents',
      skill_tag: 'Application Ready',
    },
  ];
}
