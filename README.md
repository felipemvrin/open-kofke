# OPEN KOFKE

Premium, multi-tenant SaaS for managing and publishing digital restaurant menus.

## Current MVP

- React 19, Vite, strict TypeScript, Tailwind CSS v4.
- Editorial Roboto Slab / Manrope typography and reusable interface primitives.
- Supabase magic-link authentication, protected workspaces, and restaurant onboarding.
- Transactional restaurant creation with PostgreSQL RLS tenant isolation.
- Restaurant branding, logo, cover image, contact details, and theme colors.
- Multiple menus with categories, stable ordering, dishes, variants, availability, featured state, images, and dietary labels.
- Responsive public menus with dynamic metadata and SVG QR codes.
- Privacy-first seven-day analytics for direct and QR visits.
- Vercel production configuration and security headers.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set only public browser credentials in `.env.local`:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable-key>
```

Never place a Supabase service-role or secret key in `VITE_*` variables.

## Database

```bash
supabase link --project-ref <project-ref>
supabase migration list --remote
supabase db push --remote
```

The migration chain covers tenant schema, RLS, media policies, publication invariants, grants, and privacy-safe analytics. Regenerate `src/types/database.ts` after schema changes.

## Quality checks

```bash
npm run check
npm run smoke:production
```

`npm run check` runs lint, tests, and a production build. `smoke:production` verifies that Supabase is reachable, published reads are available, and anonymous writes are rejected.

## Deployment

Vercel SPA deployment and security headers are configured in `vercel.json`. Production environment variables and Supabase Auth redirects are documented in [production.md](docs/production.md).

## Documentation

- [Architecture](docs/architecture.md)
- [Database and security model](docs/database.md)
- [Delivery roadmap](docs/roadmap.md)
- [Production readiness](docs/production.md)

OPEN KOFKE — Cartas digitales creadas con intención.
