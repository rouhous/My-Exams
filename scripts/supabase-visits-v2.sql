-- Visit counter, step 2: separate the sites in the family and record movement
-- between our own pages. Run this once in the Supabase SQL editor.
--
-- IMPORTANT: in the function below, replace PASTE-YOUR-EXISTING-SHA256-HERE with
-- the hash already inside the deployed visit_stats body. To read it:
--   select prosrc from pg_proc where proname = 'visit_stats';
-- Nothing else needs changing. Re-running the whole file is safe.

alter table public.visits add column if not exists site text;
alter table public.visits add column if not exists ref  text;
create index if not exists visits_site_idx on public.visits (site);
create index if not exists visits_ref_idx  on public.visits (ref);

create or replace function public.visit_stats(pass text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  expected text := 'PASTE-YOUR-EXISTING-SHA256-HERE';
begin
  if pass is null or encode(sha256(coalesce(pass,'')::bytea), 'hex') <> expected then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
  return jsonb_build_object(
    'today', (select count(*) from visits where ts >= date_trunc('day', now())),
    'devices_today', (select count(distinct device) from visits where ts >= date_trunc('day', now())),
    'total', (select count(*) from visits),
    'devices_total', (select count(distinct device) from visits),
    'since', (select min(ts) from visits),
    'days', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select to_char(date_trunc('day', ts), 'YYYY-MM-DD') as day,
               count(*) as visits, count(distinct device) as devices
        from visits where ts >= now() - interval '7 days'
        group by 1 order by 1 desc) x),
    'sites', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select coalesce(site, case
                 when path like '/My-Exams/%' then 'myexams'
                 when path like '/English-Foundation/%' then 'english'
                 when path like '/beehive/%' then 'beehive'
                 when path like '/School-Teacher-Notebook-App/%' then 'notebook'
                 when path like '%/apps/jahez-lildaftar.html' then 'daftar'
                 when path like '%/apps/jahez-linoor.html' then 'extension'
                 when path like '%/apps/my-english-journey.html' then 'english'
                 else 'main' end) as site,
               count(*) as visits
        from visits where ts >= now() - interval '30 days'
        group by 1 order by 2 desc) x),
    'refs', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select ref, count(*) as visits from visits
        where ts >= now() - interval '30 days' and ref is not null
        group by 1 order by 2 desc limit 25) x),
    'moves', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select ref, path, count(*) as visits from visits
        where ts >= now() - interval '30 days' and ref is not null
        group by 1, 2 order by 3 desc limit 25) x),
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
