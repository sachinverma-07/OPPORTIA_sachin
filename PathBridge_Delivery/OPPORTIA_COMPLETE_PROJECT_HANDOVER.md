# OPPORTIA — Complete Project Handover & Technical Documentation

> **Official Application Name:** OPPORTIA  
> **Tagline:** *Unlock Your Opportunities.* (*Discover. Prepare. Apply. Grow.*)  
> **Problem Statement:** PS 06 – Opportunity Access for Every Student  
> **Technical Repository / Folder:** `pathbridge` (kept intact to preserve existing imports and setup)  
> **Last Updated:** Stage 2 Complete (Stages 3–9 in progress)

---

## 1. Project Overview

### 1.1 Identity & Problem Definition
**OPPORTIA** is an eligibility-first, AI-assisted student opportunity platform built for Indian school, diploma, undergraduate, postgraduate, and doctoral students—with a deliberate focus on rural students, small-town learners, low-income households, and first-generation applicants who lack institutional placement networks.

### 1.2 Why This Problem Matters
Students rarely miss scholarships, internships, or fellowships because opportunities do not exist. They miss them because:
1. Listings are fragmented across separate portals (NSP, AICTE, Buddy4Study, Internshala, Unstop, institutional sites).
2. Eligibility rules (income caps, domicile, percentage cutoffs, academic year) are written in dense bureaucratic language.
3. Missing documents (income certificate, bonafide, marksheets, resume) block applications at the last minute.
4. Students lack a concrete action plan when they fall short on technical skills.

### 1.3 Proposed Solution & Objectives
OPPORTIA acts as a **student decision layer** rather than a listing aggregator:
- **Deterministic 3-State Eligibility (`Eligible`, `Potentially Eligible`, `Not Eligible`)** so students never waste time or receive false eligibility claims.
- **Official Source Provenance** (`official_url`, `source_url`, `last_verified_at`, Admin Verification Queue).
- **Document Readiness Passport** backed by private owner-only storage.
- **Opportunity Gap Detector → 30-Day Roadmap** converting missing skills into a 4-week milestone plan with free SWAYAM/NPTEL links.
- **Grounded Bilingual AI Assistant (English / हिंदी)** that explains rules without inventing deadlines or eligibility conditions.

---

## 2. Research and Problem Validation

All external statistics below come from the project's **Perplexity Research Report** (no statistics have been invented):
- **Lack of Structured Career Guidance:** Only ~10% of students in a large Indian career aspirations study reported access to structured professional career guidance, leaving ~90% without it (*iDreamCareer Bharat Career Aspirations Report, 2025*).
- **Network Dependency:** In a scholarship impact study (*Kotak Education Foundation Scholarship Project FY 2025–26*), 56% of surveyed scholars learned about the scholarship through school/college teachers, while digital platforms accounted for 43%.
- **Marginalised Student Barriers:** A survey of 102 current and former scholarship recipients across Bihar, Maharashtra, Punjab, and Rajasthan found that more than half reported caste-based barriers and incomplete support (*IDR Online*).
- **Connectivity vs. Comprehension:** Rural India accounts for 548 million active internet users (~57% of India's base, *IAMAI Report, 2025*), showing connectivity alone does not solve discovery, eligibility comprehension, or guidance.

### Competitor & Gap Summary
| Platform | Primary Strength | Gap Addressed by OPPORTIA |
| :--- | :--- | :--- |
| **National Scholarship Portal (NSP)** | Authoritative government scholarship disbursal | Complex rules; scholarships only; no skill roadmap or internship/hackathon tracking |
| **Buddy4Study** | Large scholarship aggregator | Scholarship-first; limited career/internship/skill-gap integration |
| **AICTE National Internship Portal** | Verified internships in 22 languages | Internships only; no scholarship eligibility or document passport |
| **Internshala / Unstop** | High volume of internships & competitions | Not designed around government scholarship eligibility or document readiness |
| **LinkedIn** | Professional networking & job alerts | Assumes profile maturity & existing social capital |

---

## 3. Complete Features (Factual Codebase Mapping)

| Feature | Implementation Files | Backend / DB Table | Current Status |
| :--- | :--- | :--- | :--- |
| **Public Landing, About, How It Works, Contact** | `LandingPage.tsx`, `AboutPage.tsx`, `HowItWorksPage.tsx`, `ContactPage.tsx` | None (static + live env check) | **Migrated to Bootstrap 5.3 (Stage 2)** |
| **Auth (Login, Signup, Forgot Password, Protected Routes)** | `LoginPage.tsx`, `SignupPage.tsx`, `ForgotPasswordPage.tsx`, `ProtectedRoute.tsx`, `AuthContext.tsx` | `auth.users`, `profiles`, `user_roles` | **Migrated to Bootstrap 5.3 (Stage 2)**; needs live `.env.local` key test |
| **Student Onboarding & Profile** | `OnboardingPage.tsx`, `ProfilePage.tsx` | `profiles`, `student_skills`, `student_interests` | Implemented (Tailwind → Bootstrap migration pending in Stage 3) |
| **Opportunity Discovery & Details** | `PublicExplorePage.tsx`, `OpportunityDetailPage.tsx`, `OpportunityCard.tsx`, `useOpportunities.ts` | `opportunities`, `opportunity_categories`, `saved_opportunities`, `opportunity_reports` | `PublicExplorePage` & `OpportunityCard` migrated; `OpportunityDetailPage` migration pending |
| **Deterministic 3-State Eligibility & Matching** | `src/lib/eligibility.ts` (`evaluateEligibility`, `computeProfileCompletion`), `EligibilityCheckerPage.tsx`, `RecommendedOpportunitiesPage.tsx` | Reads `profiles`, `opportunities`, `student_documents` | Logic **fully tested (6/6 unit tests)**; UI migration pending |
| **Opportunity Gap Detector & 30-Day Roadmap** | `GapDetectorPage.tsx`, `SkillRoadmapPage.tsx`, `generateRoadmapFromGaps()` | `roadmap_tasks` | Implemented; UI migration pending |
| **Document Readiness Passport** | `DocumentCentrePage.tsx` | `student_documents` + `student-documents` private bucket | Implemented; UI migration pending |
| **Deadline Risk Radar** | `DeadlineCalendarPage.tsx`, `getDeadlineRisk()` | `opportunities`, `applications`, `notifications` | **Migrated to Bootstrap 5.3 + Custom Reminders added** |
| **Application Tracker (Kanban)** | `ApplicationTrackerPage.tsx` | `applications` | **Upgraded to 7-column Bootstrap Kanban board** |
| **AI Student Assistant** | `AIAssistantPage.tsx`, `src/lib/aiClient.ts`, `supabase/functions/pathbridge-ai/index.ts` | Edge Function `pathbridge-ai` (`GEMINI_API_KEY` / `OPENAI_API_KEY` + deterministic fallback) | Implemented; UI migration + `ai_conversations` logging pending |
| **Mentor Matching** | `MentorConnectPage.tsx`, `MentorManagementPage.tsx` | `mentors`, `mentor_requests` | Implemented; UI migration pending |
| **Notifications & Bilingual (EN/HI)** | `NotificationsPage.tsx`, `src/lib/i18n.ts` | `notifications`, `profiles.preferred_language` | Implemented; UI migration pending |
| **Admin Dashboard & Verification Queue** | `AdminOverviewPage.tsx`, `VerifyOpportunitiesPage.tsx`, `ManageOpportunitiesPage.tsx`, `OpportunityFormPage.tsx`, `ManageStudentsPage.tsx`, `MentorManagementPage.tsx`, `UserManagementPage.tsx`, `ManageReportsPage.tsx`, `PlatformAnalyticsPage.tsx` | `opportunities`, `profiles`, `user_roles`, `mentors`, `opportunity_reports`, `applications` | Implemented; UI migration pending |

---

## 4. Technical Architecture

- **Frontend:** React 19 + TypeScript + Vite 6, **Bootstrap 5.3** + **Bootstrap Icons** + custom CSS (`src/styles/opportia.css` using `#121212`, `#1F2937`, `#334155`, `#64748B`, `#EC4899`, `#F0D9B5`, `#F4A62A`, `#D5C4AE`). *(Tailwind is temporarily retained during staged migration and will be removed once all pages are migrated.)*
- **Backend:** Supabase (`https://pomdfeatnealyezmneez.supabase.co`, Singapore region) — PostgreSQL, Auth, Storage, Edge Functions, Row Level Security.

```mermaid
flowchart LR
  S["Student / Admin Browser (React + TS + Bootstrap 5.3)"] -->|"JWT Auth"| A["Supabase Auth"]
  S -->|"RLS-Protected Queries"| DB["PostgreSQL (15+ Tables)"]
  S -->|"Owner-Only Signed URLs"| ST["Supabase Storage (student-documents)"]
  S -->|"supabase.functions.invoke"| EF["Edge Function: pathbridge-ai"]
  EF -->|"Reads Verified Data"| DB
  EF -->|"Server-Side Secret Key"| LLM["Gemini / OpenAI API (or Deterministic Fallback)"]
```

---

## 5. Database Documentation

### Executed Migrations (`001`–`004`)
1. `supabase/migrations/001_initial_schema.sql`: Core tables (`user_roles`, `profiles`, `opportunity_categories`, `opportunities`, `student_skills`, `student_interests`, `saved_opportunities`, `applications`, `student_documents`, `application_documents`, `mentors`, `mentor_requests`, `roadmap_tasks`, `notifications`, `opportunity_reports`) + `set_updated_at()` triggers.
2. `supabase/migrations/002_rls_and_triggers.sql`: `is_admin(uid)` `SECURITY DEFINER` helper, `handle_new_user()` trigger on `auth.users`, and strict RLS policies on all 15 tables (`student_documents` is strictly owner-only).
3. `supabase/migrations/003_storage_bucket.sql`: Private `student-documents` bucket (5 MB max, PDF/JPG/PNG/WEBP) with owner-only folder RLS (`<user_id>/<filename>`).
4. `supabase/migrations/004_seed_verified_opportunities.sql`: 5 categories, 10 verified official Indian opportunities, 2 `pending_review` entries, and 4 mentors.

### Pending Optional Incremental Migration (`005`)
- `supabase/migrations/005_ai_conversations_and_audit.sql`: Adds `ai_conversations` and `admin_audit_log` with RLS. **Not yet executed in Supabase** — awaiting user review before execution.

---

## 6. AI and Innovation

- **Deterministic First:** `evaluateEligibility()` in `src/lib/eligibility.ts` computes `eligible` / `potentially_eligible` / `not_eligible`, `matchScore`, `applyConfidenceScore`, `missingSkills`, and `missingDocuments` using strict, auditable rules.
- **Grounded AI Explanations:** `supabase/functions/pathbridge-ai/index.ts` retrieves the student's profile and verified opportunity rows from PostgreSQL and instructs the LLM to cite only `[Verified Platform Data]` vs `[General Guidance]`.
- **Fallback:** If `GEMINI_API_KEY` or `OPENAI_API_KEY` is not set in Supabase Edge Function secrets, `aiClient.ts` and `pathbridge-ai` return a deterministic grounded response without failing.

---

## 7. Security & Reliability

- **Frontend Secrets:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are used in `.env.local` (`.gitignore` excludes `.env.local`). No `service_role` or LLM keys exist in frontend code.
- **Database & Storage Security:** RLS enforced on all tables; `student-documents` bucket is private (`public = false`) with 5 MB & MIME-type limits.

---

## 8. Development History & Current Build Status

- **Stage 1 (Audit):** Inspected all files, routes, migrations, and Edge Functions.
- **Stage 2 (OPPORTIA Bootstrap 5.3 Redesign):** Installed `bootstrap` + `bootstrap-icons`; created `src/styles/opportia.css`; migrated `Navbar`, `Footer`, `DashboardLayout`, `Badges`, `OpportunityCard`, `ProtectedRoute`, `LandingPage`, `AboutPage`, `HowItWorksPage`, `ContactPage`, `LoginPage`, `SignupPage`, `ForgotPasswordPage`, `PublicExplorePage`, `ApplicationTrackerPage` (Kanban), and `DeadlineCalendarPage` (custom reminders).
- **Build & Test Verification:** `npm run build` passed (`0` errors, `1.07 s`); `npm test` passed (`6/6` tests in `tests/eligibility.test.ts`).

---

## 9. Hackathon Presentation & Judge Q&A Prep

- **30-Second Intro:** *"OPPORTIA is an eligibility-first opportunity companion for Indian students. Instead of dumping thousands of links, it tells a student: Can I apply, what documents or skills am I missing, and what should I do over the next 30 days—backed by verified official sources."*
- **Live Demo Sequence:**
  1. Landing Page → Explore Opportunities (`/` → `/explore`)
  2. Login / Onboarding → Student Dashboard Overview
  3. 3-State Eligibility Checker (`Potentially Eligible` breakdown)
  4. Gap Detector → Generate 30-Day Roadmap
  5. Document Passport → Kanban Application Tracker
  6. AI Assistant (grounded response) → Admin Verification Queue
- **Key Judge Q&A:**
  - *Q: How do you prevent AI hallucinations on deadlines or eligibility?*  
    **A:** AI never decides eligibility. `evaluateEligibility()` in `src/lib/eligibility.ts` runs deterministic rule checks, and `pathbridge-ai` is grounded strictly in verified PostgreSQL records.
  - *Q: How do you protect student documents?*  
    **A:** Documents live in a private Supabase Storage bucket (`student-documents`) with folder-level RLS (`auth.uid()`) and short-lived signed URLs.
