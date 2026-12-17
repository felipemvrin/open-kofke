-- Extend restaurant branding while preserving existing RLS update checks.

alter table public.restaurants
  add column accent_color text not null default '#737b4a'
    check (accent_color ~ '^#[0-9a-fA-F]{6}$'),
  add column background_color text not null default '#f7f2e7'
    check (background_color ~ '^#[0-9a-fA-F]{6}$');

create policy "Public can view published restaurant branding" on storage.objects for select using (
  bucket_id = 'restaurant-media'
  and exists (
    select 1 from public.restaurants r
    where r.is_published
      and (r.logo_path = storage.objects.name or r.cover_path = storage.objects.name)
  )
);
