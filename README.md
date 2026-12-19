# OPEN KOFKE

A premium multi-tenant SaaS foundation for managing and publishing digital restaurant menus.

## Foundation

This repository contains the frontend foundation and the first Supabase schema:

- React 19 + strict TypeScript + Vite.
- Tailwind CSS v4 and shadcn-style reusable primitives.
- Motion, Lucide, and a locally bundled premium font library.
- Responsive public site, authenticated workspace, and permanent public menu routes.
- Supabase browser integration, multi-tenant tables, RLS policies, and scoped media storage.

The MVP includes magic-link authentication, transactional onboarding, restaurant branding, multiple menus, category/dish CRUD, variants, dietary labels, product imagery, public publication, downloadable QR codes, private analytics, and a real-time design studio with 10 editorial menu templates. Live use requires the Supabase migrations and public environment credentials.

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

Apply all files in `supabase/migrations/` through the Supabase CLI. The migration chain creates tenant entities, publication-aware RLS, media policies, analytics, commercial foundations, and independent menu-design settings. Regenerate `src/types/database.ts` after schema changes.

## Documentation

- [Architecture](docs/architecture.md)
- [Database and security model](docs/database.md)
- [Delivery roadmap](docs/roadmap.md)
- [Production readiness](docs/production.md)
- [Premium menu design system](docs/menu-design-system.md)

OPEN KOFKE — Digital menus, thoughtfully crafted.
