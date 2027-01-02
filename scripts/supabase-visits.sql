-- Internal visit counter for My Exams (project xboracsbzikojobumcke).
-- This file matches what is actually deployed. Re-running it is safe.
--
-- How access works:
--   * The anon (public) key may INSERT into public.visits and read nothing.
--   * Reads go through visit_stats(pass), a SECURITY DEFINER function that
--     compares sha256(pass) with a hash kept inside the function body.
--     The passphrase itself is never stored in the database, the repo or a page.
--   * A database-level setting (alter database ... set app.visit_pass) is NOT
--     allowed on this project, which is why the hash lives in the body.
--
-- To change the passphrase later: compute its hash and replace the value in
-- the function, then re-run only the create-or-replace statement below:
--   select encode(sha256('THE-NEW-PASSPHRASE'::bytea), 'hex');

create table if not exists public.visits (
  id bigserial primary key,
  ts timestamptz not null default now(),
  path text,
  grade smallint,
  subject text,
  tab text,
  device uuid
);

create index if not exists visits_ts_idx on public.visits (ts desc);
create index if not exists visits_grade_idx on public.visits (grade);
create index if not exists visits_subject_idx on public.visits (subject);

alter table public.visits enable row level security;

-- The public (anon) role may only insert. It can never read a row.
drop policy if exists anon_insert_visits on public.visits;
create policy anon_insert_visits on public.visits for insert to anon with check (true);

revoke all on public.visits from anon;
grant insert on public.visits to anon;
grant usage, select on sequence public.visits_id_seq to anon;

-- Aggregates for the private dashboard. The passphrase is checked inside the
-- function, so the anon role cannot read anything without it.
create or replace function public.visit_stats(pass text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  -- sha256 of the dashboard passphrase; replace with your own hash (see top).
  expected text := 'REPLACE-WITH-SHA256-OF-YOUR-PASSPHRASE';
begin
  if pass is null or encode(sha256(coalesce(pass,'')::bytea), 'hex') <> expected then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
  return jsonb_build_object(
    'today', (select count(*) from visits where ts >= date_trunc('day', now())),
    'devices_today', (select count(distinct device) from visits where ts >= date_trunc('day', now())),
    'total', (select count(*) from visits),
    'days', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(date_trunc('day', ts), 'YYYY-MM-DD') as day,
               count(*) as visits, count(distinct device) as devices
        from visits where ts >= now() - interval '7 days'
        group by 1 order by 1 desc) x),
    'grades', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select grade, count(*) as visits from visits
        where ts >= now() - interval '30 days' and grade is not null
        group by 1 order by 2 desc) x),
    'subjects', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select subject, count(*) as visits from visits
        where ts >= now() - interval '30 days' and subject is not null
        group by 1 order by 2 desc limit 40) x),
    'tabs', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select tab, count(*) as visits from visits
        where ts >= now() - interval '30 days' and tab is not null
        group by 1 order by 2 desc) x),
    'pages', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select path, count(*) as visits from visits
        where ts >= now() - interval '30 days'
        group by 1 order by 2 desc limit 25) x)
  );
end $$;

revoke all on function public.visit_stats(text) from public;
grant execute on function public.visit_stats(text) to anon;

