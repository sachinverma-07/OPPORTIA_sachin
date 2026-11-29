-- PathBridge Migration 001: Core Relational Schema
-- Safe, idempotent creation of tables, foreign keys, indexes, and constraints.

create extension if not exists "pgcrypto";

-- 1. User Roles (RBAC)
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'admin', 'mentor')),
  created_at timestamptz not null default now()
);

-- 2. Student & User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  education_level text check (education_level in ('school', 'diploma', 'undergraduate', 'postgraduate', 'phd')),
  institution text,
  course text,
  current_year integer check (current_year between 1 and 12),
  cgpa_or_percentage numeric(5,2) check (cgpa_or_percentage >= 0 and cgpa_or_percentage <= 100),
  location_city text,
  location_state text,
  is_first_gen boolean not null default false,
  income_bracket text default 'prefer_not_to_say' check (income_bracket in ('below_2_5l', '2_5l_to_5l', '5l_to_8l', 'above_8l', 'prefer_not_to_say')),
  category text default 'prefer_not_to_say' check (category in ('general', 'obc', 'sc', 'st', 'ews', 'pwd', 'prefer_not_to_say')),
  gender text default 'prefer_not_to_say' check (gender in ('female', 'male', 'other', 'prefer_not_to_say')),
  career_goal text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  onboarding_completed boolean not null default false,
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  github_url text,
  linkedin_url text,
  portfolio_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Opportunity Categories
create table if not exists public.opportunity_categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  name_hi text not null,
  description text,
  icon text not null default 'award',
  created_at timestamptz not null default now()
);

-- 4. Opportunities (with deterministic eligibility rules & provenance)
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_hi text,
  organization text not null,
  category_slug text not null references public.opportunity_categories(slug) on update cascade,
  description text not null,
  description_hi text,
  benefits text not null,
  location text not null default 'India (Remote / Online)',
  mode text not null default 'online' check (mode in ('remote', 'onsite', 'hybrid', 'online')),
  deadline date,
  is_rolling boolean not null default false,
  official_url text not null,
  source_url text not null,
  last_verified_at timestamptz not null default now(),
  verification_status text not null default 'pending_review' check (verification_status in ('draft', 'pending_review', 'verified', 'expired', 'rejected')),
  verified_by uuid references auth.users(id) on delete set null,
  is_published boolean not null default false,

  -- Deterministic eligibility criteria
  eligible_education_levels text[] not null default '{}',
  eligible_years integer[] not null default '{}',
  min_percentage numeric(5,2),
  max_income_lpa numeric(6,2),
  eligible_categories text[] not null default '{}',
  eligible_genders text[] not null default '{}',
  eligible_states text[] not null default '{}',
  required_skills text[] not null default '{}',
  required_documents text[] not null default '{}',
  application_steps jsonb not null default '[]'::jsonb,
  eligibility_summary text not null default '',

  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_category on public.opportunities(category_slug);
create index if not exists idx_opportunities_status on public.opportunities(verification_status, is_published);
create index if not exists idx_opportunities_deadline on public.opportunities(deadline);

-- 5. Normalized Student Skills & Interests
create table if not exists public.student_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  skill_name text not null,
  proficiency text not null default 'beginner' check (proficiency in ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz not null default now(),
  unique (user_id, skill_name)
);

create table if not exists public.student_interests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  interest_name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, interest_name)
);

-- 6. Saved Opportunities
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create index if not exists idx_saved_user on public.saved_opportunities(user_id);

-- 7. Applications & Status Pipeline
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  status text not null default 'interested' check (status in ('interested', 'preparing', 'applied', 'under_review', 'shortlisted', 'selected', 'rejected')),
  notes text,
  checklist_state jsonb not null default '{}'::jsonb,
  applied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create index if not exists idx_applications_user on public.applications(user_id);

-- 8. Student Documents (Private Document Centre metadata + storage path)
create table if not exists public.student_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_type text not null check (doc_type in (
    'resume', 'marksheet_10', 'marksheet_12', 'college_marksheet',
    'income_certificate', 'caste_certificate', 'bonafide', 'id_card', 'lor', 'other'
  )),
  title text not null,
  status text not null default 'missing' check (status in ('missing', 'in_progress', 'ready', 'verified')),
  storage_path text,
  file_name text,
  file_size integer,
  mime_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_documents_user on public.student_documents(user_id);

-- 9. Application Documents Join Table
create table if not exists public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  document_id uuid not null references public.student_documents(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (application_id, document_id)
);

-- 10. Mentors & Mentor Requests
create table if not exists public.mentors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  role_title text not null,
  organization text not null,
  expertise text[] not null default '{}',
  languages text[] not null default '{"English", "Hindi"}',
  bio text not null,
  location text not null default 'India (Virtual)',
  availability text not null default '2 slots / week',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.mentor_requests (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  mentor_id uuid not null references public.mentors(id) on delete cascade,
  goal_summary text not null,
  target_opportunity_id uuid references public.opportunities(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'completed')),
  mentor_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mentor_requests_student on public.mentor_requests(student_id);

-- 11. Personalized 30-Day Roadmap Tasks
create table if not exists public.roadmap_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  target_opportunity_id uuid references public.opportunities(id) on delete set null,
  week_number integer not null check (week_number between 1 and 4),
  title text not null,
  description text,
  resource_title text,
  resource_url text,
  skill_tag text,
  is_completed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_roadmap_user on public.roadmap_tasks(user_id);

-- 12. Notifications & Deadline Reminders
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'system' check (type in ('deadline', 'verification', 'mentor', 'system')),
  is_read boolean not null default false,
  link text,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id);

-- 13. Opportunity Reports (Community / Student Flagging for Admin Review)
create table if not exists public.opportunity_reports (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  reporter_id uuid references auth.users(id) on delete set null,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_opportunities_updated_at on public.opportunities;
create trigger trg_opportunities_updated_at before update on public.opportunities
for each row execute function public.set_updated_at();

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at before update on public.applications
for each row execute function public.set_updated_at();

drop trigger if exists trg_student_documents_updated_at on public.student_documents;
create trigger trg_student_documents_updated_at before update on public.student_documents
for each row execute function public.set_updated_at();

drop trigger if exists trg_mentor_requests_updated_at on public.mentor_requests;
create trigger trg_mentor_requests_updated_at before update on public.mentor_requests
for each row execute function public.set_updated_at();
