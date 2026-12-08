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
