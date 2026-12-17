# OPEN KOFKE architecture

## System shape

OPEN KOFKE is a client-rendered React application backed by Supabase. The browser receives only the public Supabase URL and anonymous key. PostgreSQL Row Level Security (RLS), foreign keys, constraints, and Supabase Storage policies form the security boundary; the frontend never grants access.

```text
Browser (React + typed routes)
  -> Supabase Auth
  -> PostgREST (PostgreSQL + RLS)
  -> Supabase Storage (path-scoped policies)
```

## Repository boundaries

- `src/app`: route composition and application-level failure/navigation states.
- `src/features`: domain-owned pages and workflows. Cross-feature imports should be exceptional.
- `src/components`: reusable, domain-neutral UI and brand components.
- `src/layouts`: persistent public and workspace navigation shells.
- `src/config` and `src/lib/supabase`: environment contracts and infrastructure adapters.
- `src/types`: shared API and generated database types.
- `supabase/migrations`: ordered, reviewable database and RLS changes.
- `docs`: architecture, schema, and delivery decisions.

## Routing

The foundation establishes stable URL contracts before domain screens are implemented:

- `/`: product landing page.
- `/sign-in`: staged authentication entry point.
- `/app`: authenticated workspace overview (auth gating is the next increment).
- `/app/restaurant`, `/app/menus`, `/app/settings`: route-reserved MVP domains.
- `/r/:restaurantSlug`: permanent public restaurant menu route.
- `*`: accessible not-found state.

The `/app` and `/r` surfaces use different layouts and remain independent. A future public route can statically pre-render or migrate to an SSR edge renderer without moving domain models.

## Tenant and access model

Organizations own restaurants. Organization membership provides administrative access, while restaurant membership supports restaurant-specific roles. Tenant data is reached only through an explicit restaurant or organization relation.

The initial roles are:

- Organization: `owner`, `admin`, `member`.
- Restaurant: `owner`, `manager`, `editor`, `viewer`.

Organization owners/admins and restaurant owners/managers/editors can mutate content. Viewers and ordinary organization members can read. Public policies expose only published restaurant/menu/category/item data.

Authorization rules live in `202612160001_initial_schema.sql` and are evaluated by PostgreSQL for every request. UI visibility is only an interaction aid.

## Authentication strategy

Supabase Auth owns sessions and passwordless/social identity. `getSupabaseClient()` creates a lazy browser singleton only when public credentials exist. The next MVP increment will add an auth context, session listener, protected route component, organization selection, and sign-in handler.

## Storage strategy

Images belong to `restaurant-media/{restaurantId}/...`. Public reads are allowed for published image delivery, while write, update, and delete operations require restaurant management rights. File size and MIME restrictions are configured on the bucket; application code should still validate uploads before sending them.

## Frontend conventions

- Strict TypeScript is enabled. Avoid `any`; model API contracts at the boundary.
- Tailwind v4 tokens live in `src/styles/index.css`.
- Shared controls follow shadcn-style composition with CVA and `cn()`.
- Motion is used only for purposeful page introduction and respects reduced motion.
- Components are semantic, keyboard reachable, and have visible focus states.
- Infrastructure credentials remain in Vite `VITE_*` values; no service-role key is allowed in the frontend.

## Decisions

1. **Use Supabase RLS as the primary authorization boundary.** This supports direct typed reads while keeping permissions close to data.
2. **Keep a browser SPA for the foundation.** The initial management surface benefits from SPA transitions; public SEO can be upgraded independently later.
3. **Use integer minor units for prices.** `CLP` values are whole units, but integer storage keeps other currencies safe and formatting explicit.
4. **Use role tables instead of embedding permissions in profiles.** This supports multiple organizations/restaurants per user without profile rewrites.
5. **Do not add state-management or component libraries yet.** React state, router data, and Supabase queries are sufficient until a concrete need appears.
