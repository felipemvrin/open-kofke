alter table public.menu_events drop column referrer_host;

drop function public.record_public_menu_event(text, uuid, public.menu_event_type, text, text);

create function public.record_public_menu_event(
  target_restaurant_slug text,
  target_menu_id uuid default null,
  target_event_type public.menu_event_type default 'menu_view',
  target_device_type text default 'unknown'
)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  target_restaurant_id uuid;
  published_menu_id uuid;
begin
  if target_event_type is null or target_device_type is null
    or target_device_type not in ('mobile', 'tablet', 'desktop', 'unknown') then
    raise exception 'Invalid analytics event';
  end if;

  select r.id into target_restaurant_id
  from public.restaurants r
  where r.slug = target_restaurant_slug and r.is_published;

  if target_restaurant_id is null then
    raise exception 'Published restaurant not found';
  end if;

  if target_menu_id is not null then
    select id into published_menu_id
    from public.menus
    where id = target_menu_id
      and restaurant_id = target_restaurant_id
      and is_published;

    if published_menu_id is null then
      raise exception 'Published menu not found';
    end if;
  end if;

  insert into public.menu_events (restaurant_id, menu_id, event_type, device_type)
  values (target_restaurant_id, published_menu_id, target_event_type, target_device_type);
end;
$$;

revoke all on function public.record_public_menu_event(text, uuid, public.menu_event_type, text) from public;
grant execute on function public.record_public_menu_event(text, uuid, public.menu_event_type, text) to anon, authenticated;

create function public.get_restaurant_analytics(target_restaurant_id uuid)
returns table (
  views bigint,
  scans bigint,
  unique_days bigint,
  mobile_share integer,
  daily jsonb
)
language sql
stable
set search_path = ''
as $$
  with days as (
    select generate_series(
      (now() at time zone 'UTC')::date - 6,
      (now() at time zone 'UTC')::date,
      interval '1 day'
    )::date as day
  ),
  event_data as (
    select event_type, (occurred_at at time zone 'UTC')::date as event_day, device_type
    from public.menu_events
    where restaurant_id = target_restaurant_id
      and occurred_at >= (((now() at time zone 'UTC')::date - 6)::timestamp at time zone 'UTC')
      and occurred_at < (((now() at time zone 'UTC')::date + 1)::timestamp at time zone 'UTC')
  ),
  daily_counts as (
    select
      days.day,
      count(event_data.event_type) filter (where event_data.event_type = 'menu_view') as views,
      count(event_data.event_type) filter (where event_data.event_type = 'qr_scan') as scans
    from days
    left join event_data on event_data.event_day = days.day
    group by days.day
  )
  select
    count(*) filter (where event_data.event_type = 'menu_view'),
    count(*) filter (where event_data.event_type = 'qr_scan'),
    count(distinct event_data.event_day),
    coalesce(
      round(100.0 * count(*) filter (where event_data.device_type = 'mobile') / nullif(count(*), 0))::integer,
      0
    ),
    coalesce((select jsonb_agg(jsonb_build_object(
      'date', daily_counts.day,
      'views', daily_counts.views,
      'scans', daily_counts.scans
    ) order by daily_counts.day) from daily_counts), '[]'::jsonb)
  from event_data
  where public.has_restaurant_access(target_restaurant_id)
$$;

revoke all on function public.get_restaurant_analytics(uuid) from public;
grant execute on function public.get_restaurant_analytics(uuid) to authenticated;
