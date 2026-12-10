-- Shared matching model learned from real outcomes (match weights and Youbility's own
-- Big Five averages). One row per model, written only by the server with the service role
-- key (api/cron/learn). Everyone can read it: it holds no personal data, only averages.
create table if not exists public.model_state (
  id          text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz default now()
);
alter table public.model_state enable row level security;
drop policy if exists "Anyone can read the shared model" on public.model_state;
create policy "Anyone can read the shared model" on public.model_state for select using (true);
grant select on public.model_state to anon, authenticated;
