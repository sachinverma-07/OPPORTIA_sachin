-- PathBridge Migration 002: Row Level Security (RLS) & Auth Triggers

-- Helper function to check admin role safely without RLS recursion
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = uid and role = 'admin'
  );
$$;

-- Automatically create profile & default 'student' role on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', '')
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS on all tables
alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.opportunity_categories enable row level security;
alter table public.opportunities enable row level security;
alter table public.student_skills enable row level security;
alter table public.student_interests enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.student_documents enable row level security;
alter table public.application_documents enable row level security;
alter table public.mentors enable row level security;
alter table public.mentor_requests enable row level security;
alter table public.roadmap_tasks enable row level security;
alter table public.notifications enable row level security;
alter table public.opportunity_reports enable row level security;

-- user_roles policies
create policy "Users can view own role" on public.user_roles
  for select using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "Only admins manage roles" on public.user_roles
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- profiles policies
create policy "Users view own profile or admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- opportunity_categories policies
create policy "Anyone can read categories" on public.opportunity_categories
  for select using (true);

create policy "Admins manage categories" on public.opportunity_categories
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- opportunities policies
create policy "Public reads published verified opportunities" on public.opportunities
  for select using (
    (is_published = true and verification_status = 'verified')
    or public.is_admin(auth.uid())
  );

create policy "Admins manage opportunities" on public.opportunities
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- student_skills & student_interests
create policy "Users manage own skills" on public.student_skills
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own interests" on public.student_interests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- saved_opportunities
create policy "Users manage own saved opportunities" on public.saved_opportunities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- applications
create policy "Users manage own applications" on public.applications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Admins view application counts" on public.applications
  for select using (public.is_admin(auth.uid()));

-- student_documents (Strictly owner-only! Even admins cannot read private student files)
create policy "Students manage own documents" on public.student_documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- application_documents
create policy "Students manage own application documents" on public.application_documents
  for all using (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

-- mentors
create policy "Anyone reads active mentors" on public.mentors
  for select using (is_active = true or public.is_admin(auth.uid()));

create policy "Admins manage mentors" on public.mentors
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- mentor_requests
create policy "Students view and create own mentor requests" on public.mentor_requests
  for select using (
    auth.uid() = student_id
    or public.is_admin(auth.uid())
    or exists (
      select 1 from public.mentors m where m.id = mentor_id and m.user_id = auth.uid()
    )
  );

create policy "Students insert own mentor requests" on public.mentor_requests
  for insert with check (auth.uid() = student_id);

create policy "Mentors or admins update mentor requests" on public.mentor_requests
  for update using (
    public.is_admin(auth.uid())
    or exists (
      select 1 from public.mentors m where m.id = mentor_id and m.user_id = auth.uid()
    )
  );

-- roadmap_tasks
create policy "Users manage own roadmap tasks" on public.roadmap_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- notifications
create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- opportunity_reports
create policy "Authenticated users can report opportunities" on public.opportunity_reports
  for insert with check (auth.uid() = reporter_id);

create policy "Reporters and admins view reports" on public.opportunity_reports
  for select using (auth.uid() = reporter_id or public.is_admin(auth.uid()));

create policy "Admins update reports" on public.opportunity_reports
  for update using (public.is_admin(auth.uid()));
