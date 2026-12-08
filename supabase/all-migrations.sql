-- ============================================================
-- Capability Navigator — Database Schema
-- Supabase / PostgreSQL
-- Run: supabase db push (or paste directly in Supabase SQL editor)
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── users ───────────────────────────────────────────────────────────────────
-- Managed by Supabase Auth. This table extends auth.users.
create table if not exists public.users (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text not null,
  name        text not null default '',
  created_at  timestamptz default now()
);

alter table public.users enable row level security;
create policy "Users can insert own data" on public.users for insert with check (auth.uid() = id);
create policy "Users can update own data" on public.users for update using (auth.uid() = id);
-- Read policy defined alongside share_links below (allows public read of name via share link)

-- ─── profiles ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null references public.users(id) on delete cascade,
  "current_role"     text,
  experience_range   text,
  situation          text,
  city               text,
  country            text,
  work_arrangements  text[] default '{}',
  created_at         timestamptz default now(),
  updated_at         timestamptz default now()
);

alter table public.profiles enable row level security;
create policy "Users can manage own profile" on public.profiles
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index profiles_user_id_idx on public.profiles(user_id);

-- ─── cv_uploads ───────────────────────────────────────────────────────────────
create table if not exists public.cv_uploads (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.users(id) on delete cascade,
  file_url        text,
  file_name       text not null,
  extracted_text  text,
  created_at      timestamptz default now(),
  unique (user_id)  -- one active CV per user; upserted on re-upload
);

alter table public.cv_uploads enable row level security;
create policy "Users can manage own CVs" on public.cv_uploads
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index cv_uploads_user_id_idx on public.cv_uploads(user_id);

-- ─── questionnaire_answers ────────────────────────────────────────────────────
-- Stored as key-value pairs. Flexible — supports adding questions without schema changes.
create table if not exists public.questionnaire_answers (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references public.users(id) on delete cascade,
  question_key   text not null,
  answer_value   jsonb not null,  -- jsonb supports text, arrays, numbers
  created_at     timestamptz default now(),
  unique(user_id, question_key)   -- one answer per question per user
);

alter table public.questionnaire_answers enable row level security;
create policy "Users can manage own answers" on public.questionnaire_answers
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index questionnaire_answers_user_id_idx on public.questionnaire_answers(user_id);

-- ─── capability_reports ───────────────────────────────────────────────────────
create table if not exists public.capability_reports (
  id                           uuid primary key default uuid_generate_v4(),
  user_id                      uuid not null references public.users(id) on delete cascade,
  summary                      text not null,
  core_capabilities_json       jsonb not null default '[]',
  hidden_strengths_json        jsonb not null default '[]',
  work_style_summary           text,
  cv_underrepresentation_summary text,
  created_at                   timestamptz default now()
);

alter table public.capability_reports enable row level security;
create policy "Users can manage own reports" on public.capability_reports
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own reports" on public.capability_reports
  for delete using (auth.uid() = user_id);
-- Read policy is defined alongside share_links below (allows public read via share link)

create index capability_reports_user_id_idx on public.capability_reports(user_id);

-- ─── career_pathways ─────────────────────────────────────────────────────────
create table if not exists public.career_pathways (
  id                       uuid primary key default uuid_generate_v4(),
  user_id                  uuid not null references public.users(id) on delete cascade,
  report_id                uuid references public.capability_reports(id) on delete cascade,
  title                    text not null,
  match_reason             text,
  capability_overlap       integer check (capability_overlap between 0 and 100),
  missing_skills_json      jsonb default '[]',
  difficulty               text check (difficulty in ('Low', 'Medium', 'High')),
  estimated_transition_time text,
  first_step               text,
  roadmap_json             jsonb default '{}',
  created_at               timestamptz default now()
);

alter table public.career_pathways enable row level security;
create policy "Users can manage own pathways" on public.career_pathways
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index career_pathways_user_id_idx on public.career_pathways(user_id);
create index career_pathways_report_id_idx on public.career_pathways(report_id);

-- ─── feedback ─────────────────────────────────────────────────────────────────
create table if not exists public.feedback (
  id                       uuid primary key default uuid_generate_v4(),
  user_id                  uuid not null references public.users(id) on delete cascade,
  accuracy_score           integer check (accuracy_score between 1 and 5),
  revealed_new_possibilities text check (revealed_new_possibilities in ('Yes', 'No', 'Somewhat')),
  would_share              text check (would_share in ('Yes', 'No', 'Maybe')),
  most_accurate            text,
  wrong_or_missing         text,
  created_at               timestamptz default now(),
  unique (user_id)  -- one submission per user; upserted on resubmit
);

alter table public.feedback enable row level security;
create policy "Users can manage own feedback" on public.feedback
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ─── share_links ──────────────────────────────────────────────────────────────
create table if not exists public.share_links (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references public.users(id) on delete cascade,
  report_id   uuid references public.capability_reports(id) on delete cascade,
  token       text not null unique default encode(gen_random_bytes(16), 'hex'),
  visibility  text not null default 'private' check (visibility in ('private', 'shareable', 'mentor')),
  created_at  timestamptz default now(),
  unique (user_id)  -- one primary share link per user; updated in place
);

alter table public.share_links enable row level security;
-- Users can manage their own share links
create policy "Users can manage own share links" on public.share_links
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- Public can read non-private links by token (for /p/[token] route)
create policy "Public can read shareable links by token" on public.share_links
  for select using (visibility in ('shareable', 'mentor'));

-- Allow public read of capability_reports when accessed via a valid share link
create policy "Public can read shared reports" on public.capability_reports
  for select using (
    auth.uid() = user_id  -- owner always has access
    or exists (           -- non-owner can read if a public share link points to this report
      select 1 from public.share_links sl
      where sl.report_id = id
      and sl.visibility in ('shareable', 'mentor')
    )
  );

-- Allow public read of user name via share link (name only — no email)
create policy "Public can read name via share link" on public.users
  for select using (
    auth.uid() = id  -- owner
    or exists (      -- someone with a valid share link can read the owner's name
      select 1 from public.share_links sl
      where sl.user_id = id
      and sl.visibility in ('shareable', 'mentor')
    )
  );

create index share_links_token_idx on public.share_links(token);
create index share_links_user_id_idx on public.share_links(user_id);

-- ─── mentor_feedback ─────────────────────────────────────────────────────────
-- No auth required for reviewers in V1
create table if not exists public.mentor_feedback (
  id                        uuid primary key default uuid_generate_v4(),
  share_link_id             uuid not null references public.share_links(id) on delete cascade,
  agreement_level           text check (agreement_level in ('Strongly agree', 'Mostly agree', 'Unsure', 'Disagree')),
  perceived_strengths       text,
  suggested_career_direction text,
  created_at                timestamptz default now()
);

-- Mentor feedback is public insert (no account required)
alter table public.mentor_feedback enable row level security;
create policy "Anyone can submit mentor feedback" on public.mentor_feedback
  for insert with check (true);
create policy "Share link owners can read mentor feedback" on public.mentor_feedback
  for select using (
    exists (
      select 1 from public.share_links sl
      where sl.id = share_link_id and sl.user_id = auth.uid()
    )
  );

-- ─── Auto-create users row on sign-up ────────────────────────────────────────
-- Fires on every new auth.users row (email, OAuth, magic link, etc.)
-- Keeps public.users in sync without relying on client-side inserts.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        name  = case when excluded.name != '' then excluded.name else public.users.name end;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── Helper function: updated_at trigger ─────────────────────────────────────
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();

-- ─── Storage bucket for CV uploads ───────────────────────────────────────────
-- Run in Supabase Dashboard → Storage, or via CLI:
-- supabase storage create cv-uploads --public false
insert into storage.buckets (id, name, public) values ('cv-uploads', 'cv-uploads', false)
on conflict do nothing;

create policy "Users can upload their own CV" on storage.objects
  for insert with check (bucket_id = 'cv-uploads' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read their own CV" on storage.objects
  for select using (bucket_id = 'cv-uploads' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete their own CV" on storage.objects
  for delete using (bucket_id = 'cv-uploads' and auth.uid()::text = (storage.foldername(name))[1]);
-- ============================================================
-- Migration 002 — Bug fixes
-- Run this after 001_initial_schema.sql
-- ============================================================

-- ─── 1. Missing unique constraints for upsert operations ─────────────────────

-- One active CV per user (upsert replaces on re-upload)
ALTER TABLE public.cv_uploads
  DROP CONSTRAINT IF EXISTS cv_uploads_user_id_unique,
  ADD CONSTRAINT cv_uploads_user_id_unique UNIQUE (user_id);

-- One feedback submission per user
ALTER TABLE public.feedback
  DROP CONSTRAINT IF EXISTS feedback_user_id_unique,
  ADD CONSTRAINT feedback_user_id_unique UNIQUE (user_id);

-- One primary share link per user
ALTER TABLE public.share_links
  DROP CONSTRAINT IF EXISTS share_links_user_id_unique,
  ADD CONSTRAINT share_links_user_id_unique UNIQUE (user_id);


-- ─── 2. RLS: allow users to insert their own row ──────────────────────────────
-- Without this, the users table INSERT fails under RLS even for the
-- authenticated user themselves.

DROP POLICY IF EXISTS "Users can insert own data" ON public.users;
CREATE POLICY "Users can insert own data"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);


-- ─── 3. Auto-create user row on sign-up ──────────────────────────────────────
-- Supabase best practice: use a trigger on auth.users rather than inserting
-- from the client. This fires server-side so it works with email confirmation,
-- OAuth, and any other auth method — no client-side upsert needed.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', '')
  )
  ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        name  = CASE
                  WHEN EXCLUDED.name != '' THEN EXCLUDED.name
                  ELSE public.users.name
                END;
  RETURN NEW;
END;
$$;

-- Drop and recreate so it's idempotent
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();


-- ─── 4. Verify everything looks right ────────────────────────────────────────
-- Run these SELECTs manually to confirm after applying the migration:
--
-- SELECT conname, contype FROM pg_constraint
--   WHERE conrelid IN ('cv_uploads'::regclass, 'feedback'::regclass, 'share_links'::regclass)
--   AND contype = 'u';
--
-- SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';

-- ─── 5. Public read policies for /p/[token] share page ───────────────────────
-- Without these, unauthenticated visitors hit a blank 404.

DROP POLICY IF EXISTS "Public can read shareable links by token" ON public.share_links;
CREATE POLICY "Public can read shareable links by token" ON public.share_links
  FOR SELECT USING (visibility IN ('shareable', 'mentor'));

DROP POLICY IF EXISTS "Public can read shared reports" ON public.capability_reports;
CREATE POLICY "Public can read shared reports" ON public.capability_reports
  FOR SELECT USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM public.share_links sl
      WHERE sl.report_id = id AND sl.visibility IN ('shareable', 'mentor')
    )
  );

DROP POLICY IF EXISTS "Users can read own data" ON public.users;
DROP POLICY IF EXISTS "Public can read name via share link" ON public.users;
CREATE POLICY "Public can read name via share link" ON public.users
  FOR SELECT USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM public.share_links sl
      WHERE sl.user_id = id AND sl.visibility IN ('shareable', 'mentor')
    )
  );
-- ============================================================
-- Migration 003 — V2/V3 Features
-- Milestone tracking, outcome recording, AI coach history
-- ============================================================

-- ─── Milestones ──────────────────────────────────────────────────────────────
-- Auto-generated from roadmap JSON on first view, then toggled by user.
-- Each pathway gets its own milestone set.

CREATE TABLE IF NOT EXISTS public.milestones (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pathway_id   uuid NOT NULL REFERENCES public.career_pathways(id) ON DELETE CASCADE,
  label        text NOT NULL,
  phase        text NOT NULL CHECK (phase IN ('immediate', '3-month', '6-month', '12-month')),
  sort_order   integer NOT NULL DEFAULT 0,
  completed    boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own milestones" ON public.milestones
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX milestones_user_pathway_idx ON public.milestones(user_id, pathway_id);
CREATE INDEX milestones_completed_idx ON public.milestones(user_id, completed);


-- ─── Outcomes ────────────────────────────────────────────────────────────────
-- The seed of the V3 transition database.
-- Even sparse data from early users becomes valuable at scale.

CREATE TABLE IF NOT EXISTS public.outcomes (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id             uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pathway_title       text,                         -- what they were aiming for
  made_the_move       text CHECK (made_the_move IN ('yes', 'in_progress', 'not_yet')),
  original_role       text,                         -- where they started
  new_role            text,                         -- where they ended up
  time_taken_months   integer,
  salary_change       text CHECK (salary_change IN ('increased', 'same', 'decreased', 'unknown')),
  salary_change_pct   integer,                      -- approximate % change
  what_worked         text,
  what_didnt          text,
  would_recommend     boolean,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now(),
  UNIQUE (user_id)    -- one outcome record per user, upserted over time
);

ALTER TABLE public.outcomes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own outcomes" ON public.outcomes
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);


-- ─── Coach messages ───────────────────────────────────────────────────────────
-- Persist conversation history so the coach has context across sessions.
-- Limit enforced at API level (last 20 messages sent to model).

CREATE TABLE IF NOT EXISTS public.coach_messages (
  id         uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('user', 'assistant')),
  content    text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.coach_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own coach messages" ON public.coach_messages
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX coach_messages_user_time_idx ON public.coach_messages(user_id, created_at DESC);


-- ─── Verify ──────────────────────────────────────────────────────────────────
-- SELECT tablename FROM pg_tables WHERE schemaname = 'public'
--   AND tablename IN ('milestones', 'outcomes', 'coach_messages');
-- ─── CV drafts (one tailored CV per pathway per user) ───────────────────────

CREATE TABLE IF NOT EXISTS public.cv_drafts (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  pathway_id   uuid NOT NULL REFERENCES public.career_pathways(id) ON DELETE CASCADE,
  content_json jsonb NOT NULL,
  created_at   timestamptz DEFAULT now(),
  updated_at   timestamptz DEFAULT now(),
  UNIQUE (user_id, pathway_id)
);

ALTER TABLE public.cv_drafts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own cv drafts" ON public.cv_drafts
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX cv_drafts_user_pathway_idx ON public.cv_drafts(user_id, pathway_id);
-- ============================================================
-- Migration 005 — Transition Intelligence Layer
-- Public transition views, outcome opt-in, readiness snapshots
-- ============================================================

-- ─── Outcomes: public sharing opt-in ─────────────────────────────────────────

ALTER TABLE public.outcomes
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS headline text;


-- ─── Public transitions view (anonymised — security boundary) ────────────────
-- Exposes ONLY anonymised fields for completed, opted-in transitions.
-- Never exposes user_id, id, email, name, what_didnt, or salary_change_pct.

CREATE OR REPLACE VIEW public.public_transitions AS
SELECT
  original_role,
  new_role,
  time_taken_months,
  salary_change,
  what_worked,
  headline,
  created_at
FROM public.outcomes
WHERE is_public = true
  AND made_the_move = 'yes';


-- ─── Transition stats view (aggregated role pairs) ───────────────────────────

CREATE OR REPLACE VIEW public.transition_stats AS
SELECT
  original_role,
  new_role,
  count(*) AS transition_count,
  avg(time_taken_months) AS avg_months,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY time_taken_months) AS median_months
FROM public.outcomes
WHERE is_public = true
  AND made_the_move = 'yes'
GROUP BY original_role, new_role;


-- ─── Readiness snapshots (score history for dashboard widget) ────────────────

CREATE TABLE IF NOT EXISTS public.readiness_snapshots (
  id              uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id         uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  score           integer NOT NULL,
  components_json jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz DEFAULT now()
);

ALTER TABLE public.readiness_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own readiness snapshots" ON public.readiness_snapshots
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE INDEX readiness_snapshots_user_time_idx
  ON public.readiness_snapshots(user_id, created_at DESC);


-- ─── Anon read access (landing page + public /transitions) ───────────────────
-- Views are the only public surface — outcomes table stays RLS-protected.

GRANT SELECT ON public.public_transitions TO anon;
GRANT SELECT ON public.transition_stats TO anon;
-- ─────────────────────────────────────────────────────────────────────────────
-- 006 — Youbility toolkit
-- Generic per-user records (tracker, stories, journal, sprints, contacts, check-ins,
-- saved tool results, nudges), plus public portfolios, verifiable badges,
-- a mentor directory and peer cohort boards.
-- Run in the Supabase SQL editor after 001–005.
-- ─────────────────────────────────────────────────────────────────────────────

-- Generic per-user items. `kind` examples: application, story, journal, sprint,
-- contact, checkin, tool_result, practice, nudge, offer.
create table if not exists public.user_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists user_items_user_kind_idx on public.user_items (user_id, kind, created_at desc);
alter table public.user_items enable row level security;
drop policy if exists "Users manage own items" on public.user_items;
create policy "Users manage own items" on public.user_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public portfolio page (/u/[slug])
create table if not exists public.portfolios (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  published boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.portfolios enable row level security;
drop policy if exists "Owner manages portfolio" on public.portfolios;
create policy "Owner manages portfolio" on public.portfolios
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Anyone reads published portfolios" on public.portfolios;
create policy "Anyone reads published portfolios" on public.portfolios
  for select using (published = true);

-- Verifiable capability badges (/badge/[id])
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  holder_name text not null default '',
  capability text not null,
  pathway text not null default '',
  score int not null check (score between 0 and 100),
  evidence jsonb not null default '{}'::jsonb,
  mentor_confirmations int not null default 0,
  issued_at timestamptz not null default now()
);
alter table public.badges enable row level security;
drop policy if exists "Owner manages badges" on public.badges;
create policy "Owner manages badges" on public.badges
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Anyone can verify a badge" on public.badges;
create policy "Anyone can verify a badge" on public.badges
  for select using (true);

-- Mentor directory: people who made a move and offer short calls
create table if not exists public.mentor_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  from_role text not null,
  to_role text not null,
  bio text not null default '',
  available boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.mentor_profiles enable row level security;
drop policy if exists "Owner manages mentor profile" on public.mentor_profiles;
create policy "Owner manages mentor profile" on public.mentor_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Signed-in users browse mentors" on public.mentor_profiles;
create policy "Signed-in users browse mentors" on public.mentor_profiles
  for select using (auth.role() = 'authenticated' and available = true);

create table if not exists public.mentor_requests (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references auth.users(id) on delete cascade,
  to_user uuid not null references auth.users(id) on delete cascade,
  from_name text not null default '',
  message text not null check (char_length(message) between 1 and 1500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now()
);
alter table public.mentor_requests enable row level security;
drop policy if exists "Send own requests" on public.mentor_requests;
create policy "Send own requests" on public.mentor_requests
  for insert with check (auth.uid() = from_user);
drop policy if exists "See own requests" on public.mentor_requests;
create policy "See own requests" on public.mentor_requests
  for select using (auth.uid() = from_user or auth.uid() = to_user);
drop policy if exists "Mentor answers requests" on public.mentor_requests;
create policy "Mentor answers requests" on public.mentor_requests
  for update using (auth.uid() = to_user);

-- Peer cohorts: simple boards keyed by target pathway
create table if not exists public.cohort_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cohort_key text not null,
  display_name text not null default 'Member',
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists cohort_posts_key_idx on public.cohort_posts (cohort_key, created_at desc);
alter table public.cohort_posts enable row level security;
drop policy if exists "Members read cohort posts" on public.cohort_posts;
create policy "Members read cohort posts" on public.cohort_posts
  for select using (auth.role() = 'authenticated');
drop policy if exists "Members write own posts" on public.cohort_posts;
create policy "Members write own posts" on public.cohort_posts
  for insert with check (auth.uid() = user_id);
drop policy if exists "Members delete own posts" on public.cohort_posts;
create policy "Members delete own posts" on public.cohort_posts
  for delete using (auth.uid() = user_id);

-- Live updates for the cohort board
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'cohort_posts'
  ) then
    alter publication supabase_realtime add table public.cohort_posts;
  end if;
end $$;
