-- People who leave their name and email after the 3-minute quick start (before they have an account).
-- Written only by the server with the service role key. RLS is on with no policies, so the
-- browser (anon or signed-in users) can neither read nor write this table.
create table if not exists public.quick_start_leads (
  id            uuid primary key default uuid_generate_v4(),
  name          text not null,
  email         text not null unique,
  current_role  text,
  consent       boolean not null default false,
  top_careers   text[] default '{}',
  style         text[] default '{}',
  created_at    timestamptz default now()
);
alter table public.quick_start_leads enable row level security;
