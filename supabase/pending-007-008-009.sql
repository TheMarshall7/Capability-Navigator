-- Youbility: migrations 007, 008 and 009 combined. Run once in the Supabase SQL Editor.

-- ─────────────────────────────────────────────────────────────────────────────
-- 007 — Competitive intelligence (internal research backlog)
-- One row per finding: a Reddit complaint, a competitor review, a user interview.
-- Internal only: RLS is on with no policies, so only the service role (Supabase
-- dashboard / SQL editor / server scripts) can read or write it. Users never see it.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.competitive_intel (
  id uuid primary key default gen_random_uuid(),
  source text not null check (source in ('reddit', 'review', 'competitor_site', 'interview', 'survey', 'support', 'other')),
  competitor text,                      -- Apt, Teal, Jobscan, CareerExplorer, Careerflow… (null = general)
  complaint text not null,              -- the problem in our words
  quote text,                           -- the user's original wording
  theme text,                           -- e.g. pricing, relevance, transferable skills, money, confidence
  frequency int not null default 1,     -- times this problem has been seen
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high')),
  opportunity text,                     -- what Youbility could build
  backlog_ref int,                      -- 1-25 from docs/competitive-backlog.md
  priority text not null default 'investigate' check (priority in ('now', 'later', 'investigate', 'done', 'rejected')),
  evidence_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists competitive_intel_theme_idx on public.competitive_intel (theme, severity);
alter table public.competitive_intel enable row level security;

-- Repeated problems first: what to build next
create or replace view public.competitive_intel_summary as
select theme, backlog_ref,
       sum(frequency) as times_seen,
       count(*) filter (where severity = 'high') as high_severity,
       array_agg(distinct competitor) filter (where competitor is not null) as competitors
from public.competitive_intel
group by theme, backlog_ref
order by times_seen desc;

-- Seed with the first findings from the December 2026 Reddit pass
insert into public.competitive_intel (source, competitor, complaint, quote, theme, severity, opportunity, backlog_ref, priority)
values
  ('reddit', 'Apt', 'Paywall revealed only after a 20-minute assessment; non-refundable.', 'You’ll spend 20 mins filling out an assessment only to find out you now must pay $120 for a year.', 'pricing', 'high', 'Show pricing before any assessment. No surprise paywalls.', 1, 'now'),
  ('reddit', 'Apt', 'Job recommendations ignored education, experience and location.', 'The jobs it was recommending me didn’t make sense based on my education, experience, or location.', 'relevance', 'high', 'Evidence-backed, location-aware matching that explains every recommendation.', 2, 'now'),
  ('reddit', null, 'Career changers do not know what direction to pursue at all.', 'I’m not sure what I actually want to do next', 'discovery', 'high', 'Unexpected Career Discovery Engine.', 6, 'now'),
  ('reddit', null, 'Serial career changer: success came from describing what they did, not their job titles.', null, 'transferable skills', 'medium', 'Match by responsibilities, not titles.', 8, 'later');


-- ─────────────────────────────────────────────────────────────────────────────
-- 008 — Capability endorsements
-- A user asks a colleague, manager or client to confirm a capability via a
-- private link (/endorse/<token>). The endorser does not need an account: the
-- public page talks to a server route that uses the service role, so neither
-- table is readable or writable by anonymous visitors directly.
-- ─────────────────────────────────────────────────────────────────────────────

create table if not exists public.endorsement_requests (
  id uuid primary key default gen_random_uuid(),
  token text unique not null check (length(token) >= 24),
  user_id uuid not null references auth.users(id) on delete cascade,
  requester_name text not null default '',
  capability text not null,
  message text not null default '',
  closed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists endorsement_requests_user_idx on public.endorsement_requests (user_id, created_at desc);
alter table public.endorsement_requests enable row level security;
drop policy if exists "Owner manages endorsement requests" on public.endorsement_requests;
create policy "Owner manages endorsement requests" on public.endorsement_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.endorsements (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.endorsement_requests(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  capability text not null,
  endorser_name text not null check (length(endorser_name) between 2 and 80),
  relationship text not null,
  endorser_role text not null default '',
  comment text not null default '' check (length(comment) <= 700),
  visible boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists endorsements_user_idx on public.endorsements (user_id, capability);
alter table public.endorsements enable row level security;
drop policy if exists "Owner reads endorsements" on public.endorsements;
create policy "Owner reads endorsements" on public.endorsements
  for select using (auth.uid() = user_id);
drop policy if exists "Owner hides or removes endorsements" on public.endorsements;
create policy "Owner hides or removes endorsements" on public.endorsements
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Owner deletes endorsements" on public.endorsements;
create policy "Owner deletes endorsements" on public.endorsements
  for delete using (auth.uid() = user_id);


-- People who leave their name and email after the 3-minute quick start (before they have an account).
-- Written only by the server with the service role key. RLS is on with no policies, so the
-- browser (anon or signed-in users) can neither read nor write this table.
create table if not exists public.quick_start_leads (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null unique,
  job_title     text,
  consent       boolean not null default false,
  top_careers   text[] default '{}',
  style         text[] default '{}',
  created_at    timestamptz default now()
);
alter table public.quick_start_leads enable row level security;


