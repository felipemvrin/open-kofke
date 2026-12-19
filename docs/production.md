# Production readiness

## Environment

Create `.env.local` for local execution and keep the same public variables available during Cloudflare Pages builds:

```env
VITE_SUPABASE_URL=https://clhchcinolqyxdwhpmpe.supabase.co
VITE_SUPABASE_ANON_KEY=<Supabase publishable key>
```

Never use a service-role or secret key in a `VITE_*` variable. `.env.local` is ignored by Git.

## Supabase

- Apply migrations with `supabase db push --remote`.
- Confirm migrations with `supabase migration list --remote`.
- Compare remote configuration with `supabase config diff --remote`.
- The production Site URL is `https://open-kofke.pages.dev` with local and Pages preview redirects configured.

## Cloudflare Pages

The Cloudflare project is `open-kofke` and is deployed to:

```text
https://open-kofke.pages.dev
```

Deploy from an authenticated Wrangler session:

```bash
npx wrangler login
npm run deploy:cloudflare
```

`wrangler.toml` selects `dist` as the asset directory. Files in `public/_redirects` and `public/_headers` provide SPA routing and production security headers.

For Cloudflare dashboard deployments, use:

```text
Build command: npm run build
Build output: dist
```

## Permanent demo

The demo restaurant is created idempotently by `202612170009_permanent_demo_menu.sql`:

```text
https://open-kofke.pages.dev/r/casa-oliva
```

It contains categories, dishes, variants, branding, and published menu data intended for public demonstration.

## QA checklist

1. Open `/`, `/sign-in`, and a nonexistent public route.
2. Request a magic link and follow it through `/app`.
3. Create the first restaurant and verify it belongs only to the signed-in user.
4. Create a second restaurant/menu with another test account and verify it is not visible to the first account.
5. Add categories, dishes, variants, labels, and an image.
6. Confirm drafts and unavailable dishes are absent from `/r/<slug>`.
7. Open the design studio, switch among all templates, test light/dark, type, Hero, and mobile preview, then save.
8. Publish, reload the public route, validate the same design, and test the SVG QR.
9. Confirm a direct public visit increases “Vistas” and a `?source=qr` visit increases “QR”.
10. Unpublish and verify the public route returns the unavailable state.
11. Run:

```bash
npm run check
npm run smoke:production
```

## Security notes

- RLS protects every tenant table; `GRANT` only exposes rows admitted by those policies.
- Anonymous users can read published rows but cannot create or update tenant data.
- Publication invariants prevent an empty menu from becoming public.
- Uploads are validated by MIME, size, bucket policy, and path-scoped restaurant permissions.
- Cloudflare Pages applies anti-framing, MIME sniffing, referrer, permissions, and CSP headers.
