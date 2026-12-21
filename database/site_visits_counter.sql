-- ============================================================
-- عداد زيارات الموقع: كل فتح للموقع = زيارة جديدة
-- شغّل هذا الملف مرة واحدة في Supabase SQL Editor.
-- ============================================================

create or replace function public.increment_site_visits()
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  new_total bigint;
  today date := (now() at time zone 'utc')::date;
begin
  -- 1) زيادة العداد الكلي (الزيارات)
  update public.site_stats
     set visits = coalesce(visits, 0) + 1,
         updated_at = now()
   where id = 1
  returning visits into new_total;

  if new_total is null then
    insert into public.site_stats (id, visits, updated_at)
    values (1, 1, now())
    on conflict (id) do update
      set visits = public.site_stats.visits + 1,
          updated_at = now()
    returning visits into new_total;
  end if;

  -- 2) زيادة عداد زيارات اليوم
  insert into public.daily_views (view_date, views_count)
  values (today, 1)
  on conflict (view_date) do update
    set views_count = public.daily_views.views_count + 1;

  return new_total;
end;
$$;

revoke all on function public.increment_site_visits() from public;
grant execute on function public.increment_site_visits() to anon, authenticated;
