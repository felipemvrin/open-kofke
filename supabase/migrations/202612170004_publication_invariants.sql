-- Keep publication state consistent even if a client bypasses the convenience RPC.

create or replace function public.enforce_publishable_menu()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.is_published and not exists (
    select 1
    from public.menu_categories c
    join public.menu_items i on i.category_id = c.id
    where c.menu_id = new.id
      and c.is_visible
      and i.status = 'available'
  ) then
    raise exception 'A published menu requires at least one available item in a visible category';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_publishable_menu() from public;

create trigger enforce_publishable_menu_before_insert_update
before insert or update of is_published on public.menus
for each row execute function public.enforce_publishable_menu();

create or replace function public.sync_restaurant_publication_from_menu()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  has_published_menu boolean;
  target_restaurant_id uuid;
begin
  target_restaurant_id := coalesce(new.restaurant_id, old.restaurant_id);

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

revoke all on function public.sync_restaurant_publication_from_menu() from public;

create trigger sync_restaurant_after_menu_insert_update
  after insert or update of is_published on public.menus
  for each row execute function public.sync_restaurant_publication_from_menu();

create or replace function public.protect_restaurant_publication()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  has_published_menu boolean;
begin
  select exists (
    select 1 from public.menus
    where restaurant_id = new.id and is_published
  ) into has_published_menu;

  new.is_published := has_published_menu;
  new.published_at := case when has_published_menu then coalesce(new.published_at, now()) else null end;
  return new;
end;
$$;

revoke all on function public.protect_restaurant_publication() from public;

create trigger protect_restaurant_publication_before_update
before update of is_published, published_at on public.restaurants
for each row execute function public.protect_restaurant_publication();
