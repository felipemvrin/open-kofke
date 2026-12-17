# OPEN KOFKE delivery roadmap

## Completed

### Phase 1 — Foundation

- React, strict TypeScript, Vite, Tailwind v4, Motion, and Supabase.
- Feature-based architecture, design tokens, reusable UI, routing, and responsive layouts.

### Phase 2 — Access and tenancy

- Magic-link authentication, session recovery, protected routes, and sign-out.
- Organization and restaurant onboarding in one secure transaction.
- Role-aware RLS and strict tenant ownership boundaries.

### Phase 3 — First publication

- Categories, dishes, prices, availability, preview, and publication.
- Permanent restaurant URL and downloadable SVG QR.
- Public menu resolves only published data.

### Phase 4 — Restaurant and menu management

- Restaurant profile, contact data, branding, logo, cover, and colors.
- Multiple menus, category/dish CRUD, stable ordering, variants, and featured dishes.
- Dietary labels, product imagery, safe upload rules, and complete public presentation.

### Phase 5 — Production readiness and privacy-first analytics

- Vercel SPA configuration and security headers.
- Dynamic restaurant metadata and Open Graph fields.
- Database grants, publication invariants, and safe Storage access.
- Anonymous direct/QR analytics without IPs, cookies, or personal identifiers.
- Seven-day dashboard aggregates and production smoke tests.

## Current phase — Commercial readiness foundation

1. Plan/subscription schema and database-enforced capacity limits are implemented.
2. Workspace plan usage and provider-neutral upgrade states are implemented.
3. Connect a billing provider and customer portal without coupling it to menu features.
4. Add organization-level roles and invitations.
5. Apply plan-aware analytics retention.

## Next product phases

- Stripe or equivalent billing and customer portal.
- Custom domains and multiple branches.
- Scheduled/seasonal menus and promotions.
- Multi-language menus and richer restaurant SEO.
- Advanced theme presets and PWA installation.
- Extended analytics after privacy and retention review.

## Permanent launch checklist

- Claim a permanent Vercel project and configure production environment variables.
- Replace temporary Supabase Auth URLs with the final domain.
- Apply every pending migration and verify `supabase config diff --remote` is empty.
- Complete a two-account tenant-isolation test against production.
- Run `npm run check` and `npm run smoke:production` before each release.

Each phase must preserve RLS, test critical business logic, and document externally visible changes.
