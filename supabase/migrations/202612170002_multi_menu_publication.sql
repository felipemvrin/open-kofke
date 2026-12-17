create function public.lock_menu_restaurant()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  perform 1 from public.restaurants where id = old.restaurant_id for update;
  return old;
end;
$$;

create function public.sync_restaurant_publication()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  has_published_menu boolean;
begin
  select exists (
    select 1 from public.menus
    where restaurant_id = old.restaurant_id and is_published
  ) into has_published_menu;

  update public.restaurants
  set is_published = has_published_menu,
      published_at = case when has_published_menu then coalesce(published_at, now()) else null end,
      updated_at = now()
  where id = old.restaurant_id and is_published is distinct from has_published_menu;
  return null;
end;
$$;

revoke all on function public.lock_menu_restaurant() from public;
revoke all on function public.sync_restaurant_publication() from public;

create trigger lock_menu_restaurant_before_delete
before delete on public.menus for each row execute function public.lock_menu_restaurant();

create trigger sync_restaurant_after_menu_delete
after delete on public.menus for each row execute function public.sync_restaurant_publication();

create or replace function public.publish_restaurant_menu(target_menu_id uuid, target_published boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  target_restaurant_id uuid;
  has_published_menu boolean;
begin
  select restaurant_id into strict target_restaurant_id
  from public.menus
  where id = target_menu_id
  for update;

  if not public.can_manage_restaurant(target_restaurant_id) then
    raise exception 'Not authorized to publish this restaurant';
  end if;

  perform 1 from public.restaurants where id = target_restaurant_id for update;

  update public.menus
  set is_published = target_published,
      updated_at = now()
  where id = target_menu_id and restaurant_id = target_restaurant_id;

  select exists (
    select 1 from public.menus
    where restaurant_id = target_restaurant_id and is_published
  ) into has_published_menu;

  update public.restaurants
  set is_published = has_published_menu,
      published_at = case when has_published_menu then coalesce(published_at, now()) else null end,
      updated_at = now()
  where id = target_restaurant_id;
end;
$$;
