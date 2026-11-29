# PathBridge

> **Discover Opportunities. Bridge the Gap. Build Your Future.**  
> Built for **PS 06 – Opportunity Access for Every Student**.

PathBridge is an eligibility-first student opportunity platform built with **React, TypeScript, Vite, Tailwind CSS, and Supabase** (PostgreSQL, Authentication, Storage, Row Level Security, and Edge Functions).

Instead of competing on listing volume, PathBridge acts as a **student decision layer**:
- **3-State Deterministic Eligibility Checker:** `Eligible`, `Potentially Eligible`, and `Not Eligible` (never fabricates eligibility when profile fields or documents are missing).
- **Verified Provenance:** Every opportunity links to an official source URL and passes through an Admin Verification Queue.
- **Document Centre:** Private, owner-only Supabase Storage bucket (`student-documents`) with RLS.
- **Opportunity Gap Detector & 30-Day Roadmap:** Converts missing skills into a 4-week milestone plan with free SWAYAM/NPTEL resources.
- **Grounded Bilingual AI (English / हिंदी):** Secure Supabase Edge Function (`pathbridge-ai`) grounded in verified platform data.

---

## 1. Local Environment Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Open `.env.local` and set your **Supabase Publishable / Anon Key** for project `pomdfeatnealyezmneez`:
   ```env
   VITE_SUPABASE_URL=https://pomdfeatnealyezmneez.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key-from-supabase-dashboard>
   ```
   *(Never put your `service_role` key or LLM API keys in `.env.local`.)*
4. Start the development server:
   ```bash
   npm run dev
   ```

---

## 2. Supabase Database & Storage Setup (Required)

Open your **Supabase Dashboard** (`https://supabase.com/dashboard/project/pomdfeatnealyezmneez`) → **SQL Editor**, and run the migration files in order:

1. `supabase/migrations/001_initial_schema.sql` — Creates all relational tables, foreign keys, indexes, and constraints.
2. `supabase/migrations/002_rls_and_triggers.sql` — Enables Row Level Security on every table and sets up automatic profile + `student` role creation on signup.
3. `supabase/migrations/003_storage_bucket.sql` — Creates the private `student-documents` bucket (5 MB limit, PDF/JPG/PNG/WEBP) with owner-only RLS policies.
4. `supabase/migrations/004_seed_verified_opportunities.sql` — Seeds official Indian scholarships, internships, fellowships, hackathons, SWAYAM/NPTEL courses, 2 pending-review entries for Admin testing, and mentors.

---

## 3. Deploying the AI Edge Function (Optional for Live LLM)

The frontend calls `supabase.functions.invoke('pathbridge-ai')` and automatically falls back to a deterministic grounded response if no LLM key is set.

To enable live Gemini or OpenAI responses:
```bash
npx supabase login
npx supabase link --project-ref pomdfeatnealyezmneez
npx supabase secrets set GEMINI_API_KEY=your_gemini_api_key
npx supabase functions deploy pathbridge-ai
```

---

## 4. Creating an Admin User for Demo

1. Sign up as a normal user in the app.
2. In Supabase Dashboard → **SQL Editor**, promote your user to `admin`:
   ```sql
   update public.user_roles
   set role = 'admin'
   where user_id = '<your-auth-user-uuid>';
   ```
3. Refresh the app to access `/admin` (Verification Queue, Add/Edit Opportunities, Student Directory, Reports, Analytics).

---

## 5. Verification & Deployment

Run typechecking, production build, and unit tests:
```bash
npm run build
npm test
```

Deploy `dist/` to **Vercel** or **Netlify**, adding `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the hosting provider's environment variables.
