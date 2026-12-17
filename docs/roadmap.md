# Delivery roadmap

## Phase 1 — Foundation (implemented)

- Vite, React, strict TypeScript, Tailwind CSS v4.
- OPEN KOFKE typography, palette, responsive primitives, and public/workspace layouts.
- Public, authentication, workspace, menu, and route-not-found contracts.
- Lazy Supabase browser client and environment validation.
- Core multi-tenant PostgreSQL migration with publication-aware RLS and storage policies.
- Foundational test and quality scripts.

## Phase 2 — Access and restaurant setup

1. Sign in with a Supabase magic link and recover the session.
2. Create the first organization and restaurant in one transaction.
3. Protect workspace routes and provide sign-out.

## Phase 3 — First publication

1. Create the first menu, category, and dish with essential fields.
2. Preview and publish the restaurant menu.
3. Generate its permanent QR link.

After this flow works end to end, add invitations, role tests, richer branding, image uploads, and advanced menu controls.

## Phase 3 — Restaurant and menu management

1. Restaurant profile and branding forms.
2. Menu and category CRUD with stable ordering.
3. Dish CRUD, variants, availability, featured state, and dietary labels.
4. Safe image upload, deletion, alt text, and responsive transforms.
5. Optimistic interaction, empty/error/loading states, and live preview.

## Phase 4 — Public publication

1. Resolve published restaurant/menu data through the permanent slug route.
2. Build accessible mobile-first category navigation and dish cards.
3. Add restaurant SEO metadata, share image strategy, and analytics events.
4. Generate permanent restaurant/menu QR codes and PNG/SVG downloads.
5. Add an explicit unpublished/maintenance state without leaking drafts.

## Phase 5 — Commercial readiness

- Plans, limits, and billing integration.
- Custom domains and multiple branches.
- Advanced themes and brand presets.
- Translation, scheduling, promotions, PWA, and API integrations.

Each increment must ship with RLS checks, tests for critical business logic, and updated documentation. Product breadth must not outrun tenant safety or operational usability.
