# Delivery roadmap

## Phase 1 — Foundation (implemented)

- Vite, React, strict TypeScript, Tailwind CSS v4.
- OPEN KOFKE typography, palette, responsive primitives, and public/workspace layouts.
- Public, authentication, workspace, menu, and route-not-found contracts.
- Lazy Supabase browser client and environment validation.
- Core multi-tenant PostgreSQL migration with publication-aware RLS and storage policies.
- Foundational test and quality scripts.

## Phase 2 — Authentication and tenancy

1. Implement magic-link sign-in, callback handling, session provider, and sign-out.
2. Create a first-organization/restaurant onboarding transaction.
3. Add protected routing and active organization/restaurant state.
4. Add policy tests for owner, admin, editor, viewer, outsider, and anonymous roles.
5. Generate database types from the migrated Supabase schema.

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
