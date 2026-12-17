# OPEN KOFKE

A premium multi-tenant SaaS foundation for managing and publishing digital restaurant menus.

## Foundation

This repository contains the frontend foundation and the first Supabase schema:

- React 19 + strict TypeScript + Vite.
- Tailwind CSS v4 and shadcn-style reusable primitives.
- Motion, Lucide, and locally bundled Roboto Slab / Manrope typography.
- Public site, staged sign-in, workspace shell, and permanent public menu routes.
- Supabase browser integration, multi-tenant tables, RLS policies, and scoped media storage.

The MVP includes Supabase magic-link authentication, protected workspace routes, transactional onboarding, restaurant branding, multiple menus, category/dish CRUD, variants, dietary labels, product imagery, public publication, and downloadable QR codes. Live use requires the Supabase migrations and public environment credentials.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`. Both values are public browser configuration; never add a service-role key.

## Quality checks

```bash
npm run lint
npm run test
npm run build
# or all three
npm run check
```

## Supabase

Apply `supabase/migrations/202612160001_initial_schema.sql` to a development Supabase project through the Supabase CLI. The migration creates tenant entities, publication-aware RLS policies, helper functions, and the `restaurant-media` bucket. Regenerate `src/types/database.ts` after applying schema changes.

## Documentation

- [Architecture](docs/architecture.md)
- [Database and security model](docs/database.md)
- [Delivery roadmap](docs/roadmap.md)
- [Production readiness](docs/production.md)

OPEN KOFKE — Digital menus, thoughtfully crafted.
