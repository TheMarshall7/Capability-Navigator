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
