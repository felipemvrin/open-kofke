# Database and security model

The initial migration is `supabase/migrations/202612160001_initial_schema.sql`.

## Ownership graph

```text
auth.users 1--1 profiles
profiles *--* organizations (organization_memberships)
organizations 1--* restaurants
profiles *--* restaurants (restaurant_memberships)
restaurants 1--* menus 1--* menu_categories 1--* menu_items
menu_items 1--* product_images
menu_items 1--* product_variants
restaurants 1--* dietary_labels *--* menu_items
```

## Core constraints

- Tenant identity is immutable through foreign keys and explicit membership tables.
- Slugs are lowercase, hyphen-separated, and globally unique for restaurants and organizations.
- Menu slugs are unique within a restaurant.
- Ordering values are non-negative integers.
- Monetary values are stored as non-negative integers in the declared ISO currency.
- Profiles are created from `auth.users` through a database trigger.
- Restaurant/menu publication is explicit. Public RLS does not reveal drafts.
- Cascades remove dependent menu content with its owner while profile deletion removes memberships but preserves tenant records through organization ownership.

## RLS strategy

Every tenant table has RLS enabled. Helpers are `SECURITY DEFINER` functions with a fixed empty search path and are restricted to access/role boolean results:

- `is_organization_member`
- `can_manage_organization`
- `has_restaurant_access`
- `can_manage_restaurant`

Member read policies are separate from manager mutation policies. Public policies narrow publication status through the full restaurant → menu → category → item chain. RLS is not a substitute for request validation; the next API-facing increment should validate slugs, file names, prices, and rich-text content before writes.

## Storage

`restaurant-media` is a 10 MB bucket restricted to AVIF, JPEG, PNG, and WebP. Object paths begin with the restaurant UUID, which lets policies check `can_manage_restaurant()` on every write. Anonymous reads must correspond to a published product-image row; restaurant members can read unpublished media in their tenant.

## Migration workflow

1. Create a Supabase project or start a local stack.
2. Link the local project with the Supabase CLI.
3. Review and apply migrations with `supabase db reset` locally or the normal linked-project workflow for production.
4. Exercise public reads and organization/restaurant role checks with two or more test users.
5. Regenerate `src/types/database.ts` after schema changes and commit generated types.

No service-role key belongs in this repository or any `VITE_*` variable.
