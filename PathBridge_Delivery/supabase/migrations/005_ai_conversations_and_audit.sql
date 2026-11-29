-- PathBridge Migration 005: AI Conversations & Admin Audit Log

create table if not exists public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  user_message text not null,
  ai_reply text not null,
  provider text not null default 'deterministic-grounded',
  language text not null default 'en' check (language in ('en', 'hi')),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_conversations_user on public.ai_conversations(user_id);

alter table public.ai_conversations enable row level security;

create policy "Students manage own AI conversations" on public.ai_conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_table text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.admin_audit_log enable row level security;

create policy "Admins read and insert audit logs" on public.admin_audit_log
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
