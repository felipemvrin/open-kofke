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

## Phase 3 — First publication (implemented)

- Create the first menu, categories, and dishes with essential fields.
- Control dish availability.
- Preview and publish the restaurant menu transactionally.
- Resolve only published menu data on the permanent public route.
- Generate and download the permanent QR as SVG.

## Phase 4 — Restaurant and menu management (implemented)

- Restaurant profile, contact data, colors, logo, and cover image.
- Multiple menu creation, selection, rename, and deletion.
- Category and dish CRUD with stable ordering controls.
- Dish variants, availability, featured state, and dietary labels.
- Safe item image upload and deletion with publication-aware access.
- Empty, loading, error, and confirmation states with live public preview.

## Phase 5 — Production publication (implemented)

- Published restaurant/menu resolution, accessible navigation, and QR.
- Dynamic page metadata and Cloudflare Pages production security headers.
- Remote migrations, grants, and publication invariants.
- Privacy-first direct/QR analytics with seven-day aggregates.
- Permanent demo: `https://open-kofke.pages.dev/r/casa-oliva`.

## Phase 6 — Premium menu design studio (implemented)

- Ten data-driven editorial templates with distinct composition and typography.
- Independent light/dark editions, typography tokens, Hero controls, image library, and uploads.
- Responsive live preview and one-click restoration of the previous design.
- Design settings persisted separately from menu content and shared by the public renderer.
- Latin-only font delivery, accessible controls, and lightweight template switching.

## Phase 7 — Commercial readiness

- Plans, limits, and billing integration.
- Custom domains and multiple branches.
- Advanced themes and brand presets.
- Translation, scheduling, promotions, PWA, and API integrations.

Each increment must ship with RLS checks, tests for critical business logic, and updated documentation. Product breadth must not outrun tenant safety or operational usability.
