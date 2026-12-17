-- OPEN KOFKE foundational multi-tenant schema.
-- Run through the Supabase CLI; never expose a service-role key to the browser.

create extension if not exists pgcrypto;

create type public.organization_role as enum ('owner', 'admin', 'member');
create type public.restaurant_role as enum ('owner', 'manager', 'editor', 'viewer');
create type public.menu_item_status as enum ('draft', 'available', 'unavailable');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  locale text not null default 'es-CL',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_memberships (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.organization_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text,
  contact_email text,
  phone text,
  address text,
  logo_path text,
  cover_path text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

create table public.restaurant_memberships (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.restaurant_role not null default 'viewer',
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

create table public.menus (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  slug text not null,
  description text,
  position integer not null default 0 check (position >= 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (restaurant_id, slug)
);

create table public.menu_categories (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menus(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  description text,
  position integer not null default 0 check (position >= 0),
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.menu_categories(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 140),
  description text,
  status public.menu_item_status not null default 'draft',
  price integer check (price is null or price >= 0),
  currency_code char(3) not null default 'CLP',
  position integer not null default 0 check (position >= 0),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dietary_labels (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  slug text not null,
  unique (restaurant_id, slug)
);

create table public.menu_item_dietary_labels (
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  dietary_label_id uuid not null references public.dietary_labels(id) on delete cascade,
  primary key (menu_item_id, dietary_label_id)
);

create index organization_memberships_user_id_idx on public.organization_memberships(user_id);
create index restaurants_organization_id_idx on public.restaurants(organization_id);
create index restaurant_memberships_user_id_idx on public.restaurant_memberships(user_id);
create index menus_restaurant_id_idx on public.menus(restaurant_id);
create index menu_categories_menu_id_idx on public.menu_categories(menu_id);
create index menu_items_category_id_idx on public.menu_items(category_id);
create index product_images_menu_item_id_idx on public.product_images(menu_item_id);
create index product_variants_menu_item_id_idx on public.product_variants(menu_item_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', new.email));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_organization_member(target_organization_id uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = target_organization_id and user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_organization(target_organization_id uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.organization_memberships
    where organization_id = target_organization_id
      and user_id = auth.uid()
      and role in ('owner', 'admin')
  );
$$;

create or replace function public.has_restaurant_access(target_restaurant_id uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.restaurants r
    left join public.restaurant_memberships rm
      on rm.restaurant_id = r.id and rm.user_id = auth.uid()
    left join public.organization_memberships om
      on om.organization_id = r.organization_id and om.user_id = auth.uid()
    where r.id = target_restaurant_id and (rm.user_id is not null or om.user_id is not null)
  );
$$;

create or replace function public.can_manage_restaurant(target_restaurant_id uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.restaurants r
    left join public.restaurant_memberships rm
      on rm.restaurant_id = r.id and rm.user_id = auth.uid()
    left join public.organization_memberships om
      on om.organization_id = r.organization_id and om.user_id = auth.uid()
    where r.id = target_restaurant_id
      and (
        rm.role in ('owner', 'manager', 'editor')
        or om.role in ('owner', 'admin')
      )
  );
$$;

create or replace function public.restaurant_id_from_storage_path(target_path text)
returns uuid
language plpgsql
immutable
strict
set search_path = ''
as $$
begin
  return split_part(target_path, '/', 1)::uuid;
exception when invalid_text_representation then
  return null;
end;
$$;

alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_memberships enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_memberships enable row level security;
alter table public.menus enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.dietary_labels enable row level security;
alter table public.menu_item_dietary_labels enable row level security;

create or replace function public.create_organization_with_owner(target_name text, target_slug text)
returns uuid
language plpgsql
security definer set search_path = ''
as $$
declare
  new_organization_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  insert into public.organizations (name, slug)
  values (target_name, target_slug)
  returning id into new_organization_id;

  insert into public.organization_memberships (organization_id, user_id, role)
  values (new_organization_id, auth.uid(), 'owner');

  return new_organization_id;
end;
$$;

revoke all on function public.create_organization_with_owner(text, text) from public;
grant execute on function public.create_organization_with_owner(text, text) to authenticated;

create or replace function public.create_restaurant_with_owner(target_restaurant_name text, target_restaurant_slug text)
returns uuid
language plpgsql
security definer set search_path = ''
as $$
declare
  new_organization_id uuid;
  new_restaurant_id uuid;
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  if char_length(trim(target_restaurant_name)) not between 2 and 120 then
    raise exception 'Restaurant name must contain between 2 and 120 characters';
  end if;

  if target_restaurant_slug !~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' then
    raise exception 'Invalid restaurant slug';
  end if;

  insert into public.organizations (name, slug)
  values (trim(target_restaurant_name), target_restaurant_slug)
  returning id into new_organization_id;

  insert into public.organization_memberships (organization_id, user_id, role)
  values (new_organization_id, current_user_id, 'owner');

  insert into public.restaurants (organization_id, name, slug)
  values (new_organization_id, trim(target_restaurant_name), target_restaurant_slug)
  returning id into new_restaurant_id;

  insert into public.restaurant_memberships (restaurant_id, user_id, role)
  values (new_restaurant_id, current_user_id, 'owner');

  return new_restaurant_id;
end;
$$;

revoke all on function public.create_restaurant_with_owner(text, text) from public;
grant execute on function public.create_restaurant_with_owner(text, text) to authenticated;

create policy "Users can read own profile" on public.profiles for select using (id = auth.uid());
create policy "Users can update own profile" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "Members can read organizations" on public.organizations for select using (public.is_organization_member(id));
create policy "Organization admins can update organizations" on public.organizations for update using (public.can_manage_organization(id)) with check (public.can_manage_organization(id));

create policy "Members can read organization memberships" on public.organization_memberships for select using (public.is_organization_member(organization_id));
create policy "Organization admins can manage memberships" on public.organization_memberships for all using (public.can_manage_organization(organization_id)) with check (public.can_manage_organization(organization_id));

create policy "Members can read restaurants" on public.restaurants for select using (public.has_restaurant_access(id));
create policy "Public can read published restaurants" on public.restaurants for select using (is_published);
create policy "Organization members can create restaurants" on public.restaurants for insert with check (public.is_organization_member(organization_id));
create policy "Restaurant managers can update restaurants" on public.restaurants for update using (public.can_manage_restaurant(id)) with check (public.can_manage_restaurant(id));

create policy "Restaurant members can read memberships" on public.restaurant_memberships for select using (public.has_restaurant_access(restaurant_id));
create policy "Restaurant managers can manage memberships" on public.restaurant_memberships for all using (public.can_manage_restaurant(restaurant_id)) with check (public.can_manage_restaurant(restaurant_id));

create policy "Members can read menus" on public.menus for select using (public.has_restaurant_access(restaurant_id));
create policy "Managers can manage menus" on public.menus for all using (public.can_manage_restaurant(restaurant_id)) with check (public.can_manage_restaurant(restaurant_id));
create policy "Public can read published menus" on public.menus for select using (
  is_published and exists (select 1 from public.restaurants r where r.id = restaurant_id and r.is_published)
);

create policy "Members can read categories" on public.menu_categories for select
  using (exists (select 1 from public.menus m where m.id = menu_id and public.has_restaurant_access(m.restaurant_id)));
create policy "Managers can manage categories" on public.menu_categories for all
  using (exists (select 1 from public.menus m where m.id = menu_id and public.can_manage_restaurant(m.restaurant_id)))
  with check (exists (select 1 from public.menus m where m.id = menu_id and public.can_manage_restaurant(m.restaurant_id)));
create policy "Public can read categories for published menus" on public.menu_categories for select using (
  is_visible and exists (select 1 from public.menus m join public.restaurants r on r.id = m.restaurant_id where m.id = menu_id and m.is_published and r.is_published)
);

create policy "Members can read menu items" on public.menu_items for select
  using (exists (select 1 from public.menu_categories c join public.menus m on m.id = c.menu_id where c.id = category_id and public.has_restaurant_access(m.restaurant_id)));
create policy "Managers can manage menu items" on public.menu_items for all
  using (exists (select 1 from public.menu_categories c join public.menus m on m.id = c.menu_id where c.id = category_id and public.can_manage_restaurant(m.restaurant_id)))
  with check (exists (select 1 from public.menu_categories c join public.menus m on m.id = c.menu_id where c.id = category_id and public.can_manage_restaurant(m.restaurant_id)));
create policy "Public can read available menu items" on public.menu_items for select using (
  status = 'available' and exists (
    select 1 from public.menu_categories c join public.menus m on m.id = c.menu_id join public.restaurants r on r.id = m.restaurant_id
    where c.id = category_id and c.is_visible and m.is_published and r.is_published
  )
);

create policy "Members can read item images" on public.product_images for select
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.has_restaurant_access(m.restaurant_id)));
create policy "Managers can manage item images" on public.product_images for all
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)))
  with check (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)));
create policy "Public can read published item images" on public.product_images for select using (
  exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id join public.restaurants r on r.id = m.restaurant_id where i.id = menu_item_id and i.status = 'available' and c.is_visible and m.is_published and r.is_published)
);

create policy "Members can read variants" on public.product_variants for select
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.has_restaurant_access(m.restaurant_id)));
create policy "Managers can manage variants" on public.product_variants for all
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)))
  with check (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)));
create policy "Public can read published variants" on public.product_variants for select using (
  exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id join public.restaurants r on r.id = m.restaurant_id where i.id = menu_item_id and i.status = 'available' and c.is_visible and m.is_published and r.is_published)
);

create policy "Members can read dietary labels" on public.dietary_labels for select using (public.has_restaurant_access(restaurant_id));
create policy "Managers can manage dietary labels" on public.dietary_labels for all using (public.can_manage_restaurant(restaurant_id)) with check (public.can_manage_restaurant(restaurant_id));
create policy "Public can read dietary labels" on public.dietary_labels for select using (exists (select 1 from public.restaurants r where r.id = restaurant_id and r.is_published));

create policy "Members can read item dietary labels" on public.menu_item_dietary_labels for select
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.has_restaurant_access(m.restaurant_id)));
create policy "Managers can manage item dietary labels" on public.menu_item_dietary_labels for all
  using (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)))
  with check (exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id where i.id = menu_item_id and public.can_manage_restaurant(m.restaurant_id)));
create policy "Public can read published item dietary labels" on public.menu_item_dietary_labels for select using (
  exists (select 1 from public.menu_items i join public.menu_categories c on c.id = i.category_id join public.menus m on m.id = c.menu_id join public.restaurants r on r.id = m.restaurant_id where i.id = menu_item_id and i.status = 'available' and c.is_visible and m.is_published and r.is_published)
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('restaurant-media', 'restaurant-media', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update set public = false;

create policy "Restaurant members can view restaurant media" on storage.objects for select using (
  bucket_id = 'restaurant-media'
  and public.has_restaurant_access(public.restaurant_id_from_storage_path(name))
);
create policy "Public can view published restaurant media" on storage.objects for select using (
  bucket_id = 'restaurant-media'
  and exists (
    select 1 from public.product_images pi
    join public.menu_items i on i.id = pi.menu_item_id
    join public.menu_categories c on c.id = i.category_id
    join public.menus m on m.id = c.menu_id
    join public.restaurants r on r.id = m.restaurant_id
    where pi.storage_path = storage.objects.name
      and i.status = 'available'
      and c.is_visible
      and m.is_published
      and r.is_published
  )
);
create policy "Restaurant managers can upload media" on storage.objects for insert
  with check (bucket_id = 'restaurant-media' and public.can_manage_restaurant(public.restaurant_id_from_storage_path(name)));
create policy "Restaurant managers can update media" on storage.objects for update
  using (bucket_id = 'restaurant-media' and public.can_manage_restaurant(public.restaurant_id_from_storage_path(name)))
  with check (bucket_id = 'restaurant-media' and public.can_manage_restaurant(public.restaurant_id_from_storage_path(name)));
create policy "Restaurant managers can delete media" on storage.objects for delete
  using (bucket_id = 'restaurant-media' and public.can_manage_restaurant(public.restaurant_id_from_storage_path(name)));
