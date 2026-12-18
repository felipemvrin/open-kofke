-- Permanent, idempotent OPEN KOFKE demonstration menu.
-- This data is intentionally public and is not attached to a customer's account.
-- Temporarily bypass plan-capacity triggers while the migration role seeds public demo data.

alter table public.restaurants disable trigger enforce_restaurant_plan_limit;
alter table public.menus disable trigger enforce_menu_plan_limit;
alter table public.menu_items disable trigger enforce_item_plan_limit;

do $$
declare
  demo_org_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1001';
  demo_restaurant_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1002';
  demo_menu_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1003';
  starters_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1004';
  mains_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1005';
  desserts_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1006';
  drinks_id constant uuid := 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1007';
begin
  insert into public.organizations (id, name, slug)
  values (demo_org_id, 'Demo OPEN KOFKE', 'demo-open-kofke')
  on conflict (id) do update set name = excluded.name;

  insert into public.restaurants (
    id, organization_id, name, slug, description, address,
    accent_color, background_color, is_published
  ) values (
    demo_restaurant_id,
    demo_org_id,
    'Casa Oliva',
    'casa-oliva',
    'Cocina de estación, fuego lento y productos del valle. Una carta de ejemplo creada para descubrir OPEN KOFKE.',
    'Santiago, Chile',
    '#5f6b3e',
    '#f7f2e7',
    false
  ) on conflict (id) do update set
    name = excluded.name,
    description = excluded.description,
    address = excluded.address,
    accent_color = excluded.accent_color,
    background_color = excluded.background_color;

  insert into public.menus (id, restaurant_id, name, slug, description, position, is_published)
  values (demo_menu_id, demo_restaurant_id, 'Carta de temporada', 'carta-de-temporada', 'Una selección breve que cambia con el mercado.', 0, false)
  on conflict (id) do update set name = excluded.name, description = excluded.description;

  insert into public.menu_categories (id, menu_id, name, description, position, is_visible) values
    (starters_id, demo_menu_id, 'Para comenzar', 'Sabores frescos para compartir.', 0, true),
    (mains_id, demo_menu_id, 'Desde la cocina', 'Platos principales cocinados a fuego lento.', 1, true),
    (desserts_id, demo_menu_id, 'Algo dulce', 'Un final sencillo y memorable.', 2, true),
    (drinks_id, demo_menu_id, 'Bebidas', 'Acompañamientos sin alcohol.', 3, true)
  on conflict (id) do update set name = excluded.name, description = excluded.description, position = excluded.position;

  insert into public.menu_items (id, category_id, name, description, status, price, currency_code, position, is_featured) values
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1010'::uuid, starters_id, 'Betarraga asada', 'Labneh, nuez, miel de merkén y aceite de eneldo.', 'available', 12500, 'CLP', 0, true),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1011'::uuid, starters_id, 'Burrata del valle', 'Tomates maduros, albahaca, oliva y pan tostado.', 'available', 13900, 'CLP', 1, false),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1012'::uuid, mains_id, 'Pescado de mercado', 'Hinojo, limón en conserva y caldo de hierbas.', 'available', 18900, 'CLP', 0, true),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1013'::uuid, mains_id, 'Risotto de hongos', 'Queso maduro, tomillo y migas de oliva.', 'available', 16500, 'CLP', 1, false),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1014'::uuid, mains_id, 'Pollo al carbón', 'Puré de coliflor, cebolla encurtida y jugo de asado.', 'available', 17400, 'CLP', 2, false),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1015'::uuid, desserts_id, 'Peras al vino', 'Canela, crema batida y almendras tostadas.', 'available', 7900, 'CLP', 0, false),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1016'::uuid, desserts_id, 'Chocolate y sal de mar', 'Ganache tibia, aceite de oliva y pan crocante.', 'available', 8500, 'CLP', 1, true),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1017'::uuid, drinks_id, 'Limonada de temporada', 'Limón, hierbas del jardín y soda.', 'available', 4900, 'CLP', 0, false),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1018'::uuid, drinks_id, 'Infusión fría de frutos rojos', 'Frutilla, arándano, hibisco y limón.', 'available', 5200, 'CLP', 1, false)
  on conflict (id) do update set
    name = excluded.name,
    description = excluded.description,
    status = excluded.status,
    price = excluded.price,
    position = excluded.position,
    is_featured = excluded.is_featured;

  insert into public.product_variants (id, menu_item_id, name, price, position) values
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1020'::uuid, 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1012'::uuid, 'Media porción', 10900, 0),
    ('b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1021'::uuid, 'b7d60e9a-7f2f-4af2-92a6-4d5d7e2c1012'::uuid, 'Porción completa', 18900, 1)
  on conflict (id) do update set price = excluded.price, position = excluded.position;

  update public.menus set is_published = true, updated_at = now() where id = demo_menu_id;
  update public.restaurants set is_published = true, published_at = now(), updated_at = now() where id = demo_restaurant_id;
end;
$$;

alter table public.restaurants enable trigger enforce_restaurant_plan_limit;
alter table public.menus enable trigger enforce_menu_plan_limit;
alter table public.menu_items enable trigger enforce_item_plan_limit;
