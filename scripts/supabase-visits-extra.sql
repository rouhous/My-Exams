-- All-time visitor count and the first day of data, without touching the
-- passphrase check: this function calls the deployed visit_stats(pass), which
-- raises 28000 on a wrong passphrase, and adds two fields to its result.
-- Run once in the Supabase SQL editor. Re-running is safe.

create or replace function public.visit_stats_extra(pass text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  base jsonb;
begin
  base := public.visit_stats(pass);
  return base || jsonb_build_object(
    'devices_total', (select count(distinct device) from visits),
    'since', (select min(ts) from visits)
  );
end $$;

revoke all on function public.visit_stats_extra(text) from public;
grant execute on function public.visit_stats_extra(text) to anon;
