-- Privacy-conscious aggregate analytics for public menu access.

create type public.menu_event_type as enum ('menu_view', 'qr_scan');

create table public.menu_events (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  menu_id uuid references public.menus(id) on delete cascade,
  event_type public.menu_event_type not null,
  occurred_at timestamptz not null default now(),
  referrer_host text,
  device_type text check (device_type in ('mobile', 'tablet', 'desktop', 'unknown'))
);

create index menu_events_restaurant_occurred_idx on public.menu_events(restaurant_id, occurred_at desc);
create index menu_events_menu_occurred_idx on public.menu_events(menu_id, occurred_at desc);

alter table public.menu_events enable row level security;

create policy "Restaurant members can read analytics" on public.menu_events
for select using (public.has_restaurant_access(restaurant_id));

create or replace function public.record_public_menu_event(
  target_restaurant_slug text,
  target_menu_id uuid default null,
  target_event_type public.menu_event_type default 'menu_view',
  target_device_type text default 'unknown',
  target_referrer_host text default null
)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  target_restaurant_id uuid;
  published_menu_id uuid;
begin
  if target_event_type is null or target_device_type not in ('mobile', 'tablet', 'desktop', 'unknown') then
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

  insert into public.menu_events (restaurant_id, menu_id, event_type, device_type, referrer_host)
  values (
    target_restaurant_id,
    published_menu_id,
    target_event_type,
    target_device_type,
    left(coalesce(target_referrer_host, ''), 255)
  );
end;
$$;

revoke all on function public.record_public_menu_event(text, uuid, public.menu_event_type, text, text) from public;
grant execute on function public.record_public_menu_event(text, uuid, public.menu_event_type, text, text) to anon, authenticated;

grant select on public.menu_events to authenticated;
