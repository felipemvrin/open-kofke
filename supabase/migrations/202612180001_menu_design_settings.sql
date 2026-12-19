-- Independent visual configuration for every menu. Content and presentation remain decoupled.

create table public.menu_design_settings (
  menu_id uuid primary key references public.menus(id) on delete cascade,
  template_id text not null check (template_id in (
    'maison-editorial', 'noir-gastronomique', 'minimal-atelier', 'italian-osteria',
    'japanese-contemporary', 'modern-bistro', 'organic-table', 'luxury-dining',
    'brutalist-food', 'classic-heritage'
  )),
  color_mode text not null default 'light' check (color_mode in ('light', 'dark')),
  title_font text not null default 'Cormorant Garamond',
  category_font text not null default 'Cormorant Garamond',
  item_font text not null default 'DM Sans',
  description_font text not null default 'DM Sans',
  price_font text not null default 'DM Sans',
  hero_image_url text,
  hero_storage_path text,
  hero_position text not null default 'center' check (hero_position in ('top', 'center', 'bottom', 'left', 'right')),
  hero_height text not null default 'tall' check (hero_height in ('short', 'medium', 'tall')),
  hero_show_title boolean not null default true,
  hero_overlay integer not null default 35 check (hero_overlay between 0 and 80),
  hero_alignment text not null default 'center' check (hero_alignment in ('left', 'center', 'right')),
  hero_subtitle text,
  content_alignment text not null default 'left' check (content_alignment in ('left', 'center', 'right')),
  spacing_scale integer not null default 100 check (spacing_scale between 75 and 140),
  border_radius integer not null default 12 check (border_radius between 0 and 32),
  accent_color text not null default '#6f7650' check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_design_settings enable row level security;

create policy "Restaurant members can read menu design" on public.menu_design_settings
for select using (
  exists (
    select 1 from public.menus m
    where m.id = menu_id and public.has_restaurant_access(m.restaurant_id)
  )
);

create policy "Restaurant managers can manage menu design" on public.menu_design_settings
for all using (
  exists (
    select 1 from public.menus m
    where m.id = menu_id and public.can_manage_restaurant(m.restaurant_id)
  )
) with check (
  exists (
    select 1 from public.menus m
    where m.id = menu_id and public.can_manage_restaurant(m.restaurant_id)
  )
);

create policy "Public can read published menu design" on public.menu_design_settings
for select using (
  exists (
    select 1 from public.menus m
    join public.restaurants r on r.id = m.restaurant_id
    where m.id = menu_id and m.is_published and r.is_published
  )
);

grant select on public.menu_design_settings to anon;
grant select, insert, update, delete on public.menu_design_settings to authenticated;

create policy "Public can read published menu hero" on storage.objects for select using (
  bucket_id = 'restaurant-media'
  and exists (
    select 1 from public.menu_design_settings d
    join public.menus m on m.id = d.menu_id
    join public.restaurants r on r.id = m.restaurant_id
    where d.hero_storage_path = storage.objects.name and m.is_published and r.is_published
  )
);

create or replace function public.get_menu_design_settings(target_menu_id uuid)
returns setof public.menu_design_settings
language sql
stable
set search_path = ''
as $$
  select d.* from public.menu_design_settings d where d.menu_id = target_menu_id;
$$;

grant execute on function public.get_menu_design_settings(uuid) to anon, authenticated;
