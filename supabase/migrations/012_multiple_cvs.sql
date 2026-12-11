-- Up to three CVs per person (an old one, one for a different kind of job...). Removes the
-- one-CV-per-person rule and caps it at three. Which CV is the main one, and the names
-- people give them, are stored in user_items (kind 'cv-meta'), so no new columns are needed.
alter table public.cv_uploads drop constraint if exists cv_uploads_user_id_key;
alter table public.cv_uploads drop constraint if exists cv_uploads_user_id_unique;

create or replace function public.cv_uploads_limit() returns trigger language plpgsql as $$
begin
  if (select count(*) from public.cv_uploads where user_id = new.user_id) >= 3 then
    raise exception 'You can keep up to 3 CVs. Delete one to add another.' using errcode = 'P0001';
  end if;
  return new;
end $$;

drop trigger if exists cv_uploads_limit on public.cv_uploads;
create trigger cv_uploads_limit before insert on public.cv_uploads for each row execute function public.cv_uploads_limit();
