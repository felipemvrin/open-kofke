-- Atomically publish or unpublish a restaurant menu after verifying tenant rights.

create or replace function public.publish_restaurant_menu(target_menu_id uuid, target_published boolean)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  target_restaurant_id uuid;
begin
  select restaurant_id into strict target_restaurant_id
  from public.menus
  where id = target_menu_id;

  if not public.can_manage_restaurant(target_restaurant_id) then
    raise exception 'Not authorized to publish this restaurant';
  end if;

  update public.menus
  set is_published = target_published,
      updated_at = now()
  where id = target_menu_id;

  update public.restaurants
  set is_published = target_published,
      published_at = case when target_published then now() else null end,
      updated_at = now()
  where id = target_restaurant_id;
end;
$$;

revoke all on function public.publish_restaurant_menu(uuid, boolean) from public;
grant execute on function public.publish_restaurant_menu(uuid, boolean) to authenticated;
