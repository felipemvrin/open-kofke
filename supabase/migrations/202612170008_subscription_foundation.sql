-- Provider-neutral subscription foundation and enforceable SaaS limits.

create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'canceled');

create table public.subscription_plans (
  id text primary key,
  name text not null,
  description text,
  max_restaurants integer not null check (max_restaurants > 0),
  max_menus_per_restaurant integer not null check (max_menus_per_restaurant > 0),
  max_items_per_restaurant integer not null check (max_items_per_restaurant > 0),
  analytics_retention_days integer not null check (analytics_retention_days > 0),
  sort_position integer not null default 0,
  is_public boolean not null default true
);

insert into public.subscription_plans (id, name, description, max_restaurants, max_menus_per_restaurant, max_items_per_restaurant, analytics_retention_days, sort_position)
values
  ('starter', 'Esencial', 'Para comenzar a publicar una carta digital.', 1, 1, 40, 7, 0),
  ('growth', 'Crecimiento', 'Para operar varias cartas y ampliar el menú.', 3, 5, 250, 90, 1),
  ('scale', 'Escala', 'Para grupos con varios restaurantes y más operaciones.', 15, 20, 2000, 365, 2);

create table public.organization_subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  plan_id text not null references public.subscription_plans(id),
  status public.subscription_status not null default 'trialing',
  trial_ends_at timestamptz,
  current_period_ends_at timestamptz,
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscription_plans enable row level security;
alter table public.organization_subscriptions enable row level security;

create policy "Anyone can read public plans" on public.subscription_plans for select using (is_public);
create policy "Members can read organization subscription" on public.organization_subscriptions for select using (public.is_organization_member(organization_id));

grant select on public.subscription_plans to anon, authenticated;
grant select on public.organization_subscriptions to authenticated;

create or replace function public.ensure_starter_subscription(target_organization_id uuid)
returns void
language plpgsql
security definer set search_path = ''
as $$
begin
  if not public.can_manage_organization(target_organization_id) then
    raise exception 'Not authorized to manage this organization';
  end if;

  insert into public.organization_subscriptions (organization_id, plan_id, status, trial_ends_at)
  values (target_organization_id, 'starter', 'trialing', now() + interval '14 days')
  on conflict (organization_id) do nothing;
end;
$$;

revoke all on function public.ensure_starter_subscription(uuid) from public;
grant execute on function public.ensure_starter_subscription(uuid) to authenticated;

create or replace function public.get_organization_plan(target_organization_id uuid)
returns table (
  plan_id text,
  plan_name text,
  status public.subscription_status,
  trial_ends_at timestamptz,
  max_restaurants integer,
  max_menus_per_restaurant integer,
  max_items_per_restaurant integer,
  analytics_retention_days integer,
  restaurant_count bigint,
  menu_count bigint,
  item_count bigint
)
language sql
stable
set search_path = ''
as $$
  select
    p.id,
    p.name,
    s.status,
    s.trial_ends_at,
    p.max_restaurants,
    p.max_menus_per_restaurant,
    p.max_items_per_restaurant,
    p.analytics_retention_days,
    count(distinct r.id),
    count(distinct m.id),
    count(distinct i.id)
  from public.organization_subscriptions s
  join public.subscription_plans p on p.id = s.plan_id
  left join public.restaurants r on r.organization_id = s.organization_id
  left join public.menus m on m.restaurant_id = r.id
  left join public.menu_categories c on c.menu_id = m.id
  left join public.menu_items i on i.category_id = c.id
  where s.organization_id = target_organization_id
    and public.is_organization_member(target_organization_id)
  group by p.id, p.name, s.status, s.trial_ends_at,
    p.max_restaurants, p.max_menus_per_restaurant,
    p.max_items_per_restaurant, p.analytics_retention_days
$$;

grant execute on function public.get_organization_plan(uuid) to authenticated;

create or replace function public.assert_plan_capacity(target_restaurant_id uuid, target_resource text)
returns void
language plpgsql
security definer set search_path = ''
as $$
declare
  target_organization_id uuid;
  plan_row record;
  usage_count bigint;
  limit_count bigint;
begin
  select organization_id into target_organization_id
  from public.restaurants where id = target_restaurant_id;

  if not public.can_manage_restaurant(target_restaurant_id) then
    raise exception 'Not authorized to manage this restaurant';
  end if;

  select * into plan_row
  from public.get_organization_plan(target_organization_id)
  limit 1;

  if plan_row is null then
    perform public.ensure_starter_subscription(target_organization_id);
    select * into plan_row from public.get_organization_plan(target_organization_id) limit 1;
  end if;

  if target_resource = 'menu' then
    select count(*) into usage_count from public.menus where restaurant_id = target_restaurant_id;
    limit_count := plan_row.max_menus_per_restaurant;
  elsif target_resource = 'item' then
    select count(distinct i.id) into usage_count
    from public.menu_items i
    join public.menu_categories c on c.id = i.category_id
    join public.menus m on m.id = c.menu_id
    where m.restaurant_id = target_restaurant_id;
    limit_count := plan_row.max_items_per_restaurant;
  else
    raise exception 'Unknown resource limit';
  end if;

  if usage_count >= limit_count then
    raise exception 'Plan limit reached for %', target_resource;
  end if;
end;
$$;

revoke all on function public.assert_plan_capacity(uuid, text) from public;
grant execute on function public.assert_plan_capacity(uuid, text) to authenticated;

create or replace function public.create_menu_with_plan_check(target_restaurant_id uuid, target_name text, target_slug text)
returns uuid
language plpgsql
security definer set search_path = ''
as $$
declare new_menu_id uuid;
begin
  perform public.assert_plan_capacity(target_restaurant_id, 'menu');
  insert into public.menus (restaurant_id, name, slug, position)
  select target_restaurant_id, target_name, target_slug, coalesce(max(position) + 1, 0)
  from public.menus where restaurant_id = target_restaurant_id
  returning id into new_menu_id;
  return new_menu_id;
end;
$$;

revoke all on function public.create_menu_with_plan_check(uuid, text, text) from public;
grant execute on function public.create_menu_with_plan_check(uuid, text, text) to authenticated;

insert into public.organization_subscriptions (organization_id, plan_id, status)
select id, 'starter', 'active' from public.organizations
on conflict (organization_id) do nothing;

create or replace function public.add_starter_subscription_for_organization()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.organization_subscriptions (organization_id, plan_id, status, trial_ends_at)
  values (new.id, 'starter', 'trialing', now() + interval '14 days')
  on conflict (organization_id) do nothing;
  return new;
end;
$$;

revoke all on function public.add_starter_subscription_for_organization() from public;

create trigger add_starter_subscription_after_organization_insert
after insert on public.organizations
for each row execute function public.add_starter_subscription_for_organization();

create or replace function public.enforce_subscription_limits()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  target_organization_id uuid;
  target_restaurant_id uuid;
  plan_row record;
  usage_count bigint;
  limit_count bigint;
begin
  if tg_table_name = 'restaurants' then
    target_organization_id := new.organization_id;
    select count(*) into usage_count from public.restaurants where organization_id = target_organization_id;
    select p.max_restaurants into limit_count
    from public.organization_subscriptions s join public.subscription_plans p on p.id = s.plan_id
    where s.organization_id = target_organization_id;
  elsif tg_table_name = 'menus' then
    target_restaurant_id := new.restaurant_id;
    perform public.assert_plan_capacity(target_restaurant_id, 'menu');
    return new;
  elsif tg_table_name = 'menu_items' then
    select c.menu_id into target_restaurant_id
    from public.menu_categories c where c.id = new.category_id;
    select m.restaurant_id into target_restaurant_id from public.menus m where m.id = target_restaurant_id;
    perform public.assert_plan_capacity(target_restaurant_id, 'item');
    return new;
  else
    return new;
  end if;

  if limit_count is not null and usage_count >= limit_count then
    raise exception 'Plan limit reached for restaurants';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_subscription_limits() from public;

create trigger enforce_restaurant_plan_limit
before insert on public.restaurants
for each row execute function public.enforce_subscription_limits();

create trigger enforce_menu_plan_limit
before insert on public.menus
for each row execute function public.enforce_subscription_limits();

create trigger enforce_item_plan_limit
before insert on public.menu_items
for each row execute function public.enforce_subscription_limits();
