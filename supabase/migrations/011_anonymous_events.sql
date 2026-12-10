-- Anonymous usage events: what people do in Youbility, never who they are (see
-- src/lib/analytics.ts). No user id, email, IP address or free text is stored: just the
-- event name, short labels, coarse group labels (e.g. four-letter type), a per-tab session
-- id and country. Written only by the server with the service role key; nobody can read it
-- through the browser. Pool it with the views below; never export individual rows.
create table if not exists public.events (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) <= 41),
  props       jsonb not null default '{}'::jsonb,
  segment     jsonb not null default '{}'::jsonb,
  session     text,
  country     text,
  created_at  timestamptz not null default now()
);
alter table public.events enable row level security;
create index if not exists events_name_time_idx on public.events (name, created_at);

-- Daily counts per event (and per four-letter type), for dashboards and anonymous insights.
-- Groups smaller than 10 sessions are left out so no one can be singled out.
create or replace view public.event_daily with (security_invoker = true) as
select date_trunc('day', created_at)::date as day, name, segment->>'type' as type, count(*) as events, count(distinct session) as sessions
from public.events
group by 1, 2, 3
having count(distinct session) >= 10;
-- security_invoker: the view follows the events table's RLS, so the browser can't read it either;
-- query it with the service role (e.g. in the Supabase dashboard).
