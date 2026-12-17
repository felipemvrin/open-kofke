# Production readiness

## Environment

Create `.env.local` for local execution and configure the same public variables in Vercel:

```env
VITE_SUPABASE_URL=https://clhchcinolqyxdwhpmpe.supabase.co
VITE_SUPABASE_ANON_KEY=<Supabase publishable key>
```

Never use a service-role or secret key in a `VITE_*` variable. `.env.local` is ignored by Git.

## Supabase

- Apply migrations with `supabase db push --remote`.
- Confirm migrations with `supabase migration list --remote`.
- Compare remote configuration with `supabase config diff --remote`.
- After the production URL changes, update `auth.site_url` and `auth.additional_redirect_urls`, review the diff, then run `supabase config push --remote`.

The current `supabase/config.toml` represents the linked remote configuration. A claimed Vercel domain replaces the temporary deployment URL.

## Vercel

`vercel.json` configures the Vite build, SPA history fallback, and security headers. Deploy from an authenticated Vercel account:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` for Preview and Production in Vercel. After the first permanent deployment, allow its origin in Supabase Auth and redeploy if credentials changed.

## QA checklist

1. Open `/`, `/sign-in`, and a nonexistent public route.
2. Request a magic link and follow it through `/app`.
3. Create the first restaurant and verify it belongs only to the signed-in user.
4. Create a second restaurant/menu with another test account and verify it is not visible to the first account.
5. Add categories, dishes, variants, labels, and an image.
6. Confirm drafts and unavailable dishes are absent from `/r/<slug>`.
7. Publish, reload the public route, and validate the SVG QR.
8. Confirm a direct public visit increases “Vistas” and a `?source=qr` visit increases “QR”.
9. Unpublish and verify the public route returns the unavailable state.
10. Run the automated checks:

```bash
npm run check
npm run smoke:production
```

## Security notes

- RLS protects every tenant table; `GRANT` only exposes rows admitted by those policies.
- Anonymous users can read published rows but cannot create or update tenant data.
- Publication invariants prevent an empty menu from becoming public and synchronize restaurant/menu state through database triggers.
- Plan limits for restaurants, menus, and dishes are enforced in PostgreSQL before writes, independently of UI state.
- Uploads are validated by MIME, size, bucket policy, and path-scoped restaurant permissions.
- `vercel.json` includes anti-framing, MIME sniffing, referrer, permissions, and CSP headers.
