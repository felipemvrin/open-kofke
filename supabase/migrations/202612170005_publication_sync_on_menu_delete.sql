-- Unpublish the restaurant when its last published menu is deleted or moved.

create or replace function public.sync_restaurant_publication_from_menu()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  has_published_menu boolean;
  target_restaurant_id uuid;
begin
  target_restaurant_id := case when tg_op = 'DELETE' then old.restaurant_id else new.restaurant_id end;

  select exists (
    select 1 from public.menus
    where restaurant_id = target_restaurant_id and is_published
  ) into has_published_menu;

  update public.restaurants
  set is_published = has_published_menu,
      published_at = case when has_published_menu then coalesce(published_at, now()) else null end,
      updated_at = now()
  where id = target_restaurant_id
    and is_published is distinct from has_published_menu;

  return null;
end;
$$;

drop trigger if exists sync_restaurant_after_menu_delete on public.menus;

create trigger sync_restaurant_after_menu_delete
  after delete on public.menus
  for each row execute function public.sync_restaurant_publication_from_menu();
