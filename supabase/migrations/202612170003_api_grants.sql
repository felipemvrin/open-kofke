-- Restore PostgREST table privileges. Row Level Security remains the authorization boundary.

grant usage on schema public to anon, authenticated;

grant select on public.restaurants, public.menus, public.menu_categories,
  public.menu_items, public.product_images, public.product_variants,
  public.dietary_labels, public.menu_item_dietary_labels to anon;

grant select, insert, update, delete on all tables in schema public to authenticated;

-- Keep privileges for future tenant tables unless a migration intentionally revokes them.
alter default privileges for role postgres in schema public
grant select on tables to anon;

alter default privileges for role postgres in schema public
grant select, insert, update, delete on tables to authenticated;
