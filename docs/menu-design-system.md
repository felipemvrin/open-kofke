# OPEN KOFKE premium menu design system

## Purpose

The menu design studio separates presentation from menu content. Products, categories, prices, variants, labels, and publication state remain unchanged when a restaurant selects another visual identity.

## Architecture

- `menu_design_settings` stores one visual configuration per menu.
- `templates.ts` is the extensible template registry.
- `MenuPreview` is shared by the live editor and public route.
- Typography, color, spacing, radius, and layout are CSS custom-property tokens.
- Hero image uploads use the existing private, tenant-scoped `restaurant-media` bucket.
- Public menu settings are readable only when the restaurant and menu are published.

## Templates

1. Maison Editorial — French editorial rhythm, photographic lead, generous serif hierarchy.
2. Noir Gastronomique — dark, cinematic, single-column fine-dining composition.
3. Minimal Atelier — Swiss-inspired grid, restrained color, highly scannable prices.
4. Italian Osteria — warm palette, tactile cards, centered category treatment.
5. Japanese Contemporary — asymmetric hero and persistent category rail on large screens.
6. Modern Bistro — bold color block, contemporary typography, quick reading.
7. Organic Table — botanical texture, rounded surfaces, natural photography.
8. Luxury Dining — centered formal composition, small-cap hierarchy, gold accents.
9. Brutalist Food — high-scale uppercase typography and hard editorial borders.
10. Classic Heritage — traditional European serif system, ornament, and dotted price hierarchy.

Every template supports a deliberately tuned light and dark edition. Dark mode is not only a color inversion; each template retains its own contrast, accent, borders, photography treatment, and spacing behavior.

## Typography library

The initial independently selectable library contains:

- Cormorant Garamond
- Playfair Display
- DM Serif Display
- Libre Baskerville
- Lora
- Instrument Serif
- Inter
- DM Sans
- Manrope
- Montserrat
- Jost
- Roboto Slab

Fonts are bundled locally as Latin-only assets. Titles, categories, product names, descriptions, and prices are separate tokens.

## Hero behavior

- Upload a tenant-owned JPG, PNG, WebP, or AVIF image, up to 10 MB.
- Select one of six curated visual-library images.
- Choose short, medium, or editorial height.
- Control focal position, overlay opacity, alignment, subtitle, and title visibility.
- The same `MenuPreview` renderer is used in the studio and published route.

The library uses illustrative Unsplash image URLs; production restaurants should upload their own imagery. No brand identity, logo, illustration, or proprietary layout from the referenced restaurants is copied.

## Transferable research principles

The following public references informed abstract hierarchy, whitespace, photography, and responsive patterns rather than copied visual identities:

- Noma site/case study: https://noma.dk/ and https://automattic.com/2025/01/09/noma-customer-story/
- Beyond Michelin restaurant web work: https://theplacebeyond.com/michelin-star-restaurants
- Pentagram restaurant identity work: https://www.pentagram.com/work/on-rye/story
- COS Collective hospitality branding: https://coscollective.de/
- MASSA hospitality branding: https://www.massabrandstudio.com/
- Awwwards One Rooftop case study: https://www.awwwards.com/sites/one-rooftop-case-study
- Awwwards Tripleta Pizza: https://www.awwwards.com/sites/tripletta-pizza
- VisibleMenus typography guide: https://visiblemenus.com/insights/restaurant-menu-fonts/
- VisibleMenus layout guide: https://visiblemenus.com/insights/restaurant-menu-layout/
- RH Now restaurant menu guide: https://rhnow.com/pages/restaurant-menu-design-guide

Core conclusions: use native HTML instead of a flattened PDF; establish a strict title/item/description/price hierarchy; keep the QR/mobile view primary; use generous whitespace; maintain name-left/price-right scanability; and make photography optional so typography-led menus remain credible.
