export type UserRoleType = 'student' | 'admin' | 'mentor';

export type EducationLevel = 'school' | 'diploma' | 'undergraduate' | 'postgraduate' | 'phd';

export type IncomeBracket =
  | 'below_2_5l'
  | '2_5l_to_5l'
  | '5l_to_8l'
  | 'above_8l'
  | 'prefer_not_to_say';

export type SocialCategory =
  | 'general'
  | 'obc'
  | 'sc'
  | 'st'
  | 'ews'
  | 'pwd'
  | 'prefer_not_to_say';

export type GenderOption = 'female' | 'male' | 'other' | 'prefer_not_to_say';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  education_level: EducationLevel | null;
  institution: string | null;
  course: string | null;
  current_year: number | null;
  cgpa_or_percentage: number | null;
  location_city: string | null;
  location_state: string | null;
  is_first_gen: boolean;
  income_bracket: IncomeBracket;
  category: SocialCategory;
  gender: GenderOption;
  career_goal: string | null;
  preferred_language: 'en' | 'hi';
  onboarding_completed: boolean;
  skills: string[];
  interests: string[];
  github_url: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  created_at: string;
  updated_at: string;
}

export type VerificationStatus = 'draft' | 'pending_review' | 'verified' | 'expired' | 'rejected';

export interface OpportunityCategory {
  id: string;
  slug: string;
  name: string;
  name_hi: string;
  description: string | null;
  icon: string;
}

export interface Opportunity {
  id: string;
  title: string;
  title_hi: string | null;
  organization: string;
  category_slug: string;
  description: string;
  description_hi: string | null;
  benefits: string;
  location: string;
  mode: 'remote' | 'onsite' | 'hybrid' | 'online';
  deadline: string | null;
  is_rolling: boolean;
  official_url: string;
  source_url: string;
  last_verified_at: string;
  verification_status: VerificationStatus;
  verified_by: string | null;
  is_published: boolean;
  eligible_education_levels: string[];
  eligible_years: number[];
  min_percentage: number | null;
  max_income_lpa: number | null;
  eligible_categories: string[];
  eligible_genders: string[];
  eligible_states: string[];
  required_skills: string[];
  required_documents: string[];
  application_steps: string[];
  eligibility_summary: string;
  created_at: string;
  updated_at: string;
}

export type ApplicationStatus =
  | 'interested'
  | 'preparing'
  | 'applied'
  | 'under_review'
  | 'shortlisted'
  | 'selected'
  | 'rejected';

export interface ApplicationRecord {
  id: string;
  user_id: string;
  opportunity_id: string;
  status: ApplicationStatus;
  notes: string | null;
  checklist_state: Record<string, boolean>;
  applied_at: string | null;
  created_at: string;
  updated_at: string;
  opportunity?: Opportunity;
}

export type DocumentType =
  | 'resume'
  | 'marksheet_10'
  | 'marksheet_12'
  | 'college_marksheet'
  | 'income_certificate'
  | 'caste_certificate'
  | 'bonafide'
  | 'id_card'
  | 'lor'
  | 'other';

export interface StudentDocument {
  id: string;
  user_id: string;
  doc_type: DocumentType;
  title: string;
  status: 'missing' | 'in_progress' | 'ready' | 'verified';
  storage_path: string | null;
  file_name: string | null;
  file_size: number | null;
  mime_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface Mentor {
  id: string;
  user_id: string | null;
  full_name: string;
  role_title: string;
  organization: string;
  expertise: string[];
  languages: string[];
  bio: string;
  location: string;
  availability: string;
  is_active: boolean;
}

export interface MentorRequest {
  id: string;
  student_id: string;
  mentor_id: string;
  goal_summary: string;
  target_opportunity_id: string | null;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  mentor_reply: string | null;
  created_at: string;
  mentor?: Mentor;
}

export interface RoadmapTask {
  id: string;
  user_id: string;
  target_opportunity_id: string | null;
  week_number: 1 | 2 | 3 | 4;
  title: string;
  description: string | null;
  resource_title: string | null;
  resource_url: string | null;
  skill_tag: string | null;
  is_completed: boolean;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'deadline' | 'verification' | 'mentor' | 'system';
  is_read: boolean;
  link: string | null;
  created_at: string;
}

export interface OpportunityReport {
  id: string;
  opportunity_id: string;
  reporter_id: string | null;
  reason: string;
  details: string | null;
  status: 'open' | 'resolved' | 'dismissed';
  created_at: string;
  opportunity?: { title: string; organization: string };
}
