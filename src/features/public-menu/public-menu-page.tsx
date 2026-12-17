import { ArrowLeft, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { getPublishedRestaurant, type PublicRestaurant } from '@/features/menu-editor/menu-service'
import { detectQrScan, recordPublicMenuEvent } from '@/features/public-menu/analytics'
import { usePageMetadata } from '@/hooks/use-page-metadata'
import { getSupabaseClient } from '@/lib/supabase/client'

const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export function PublicMenuPage() {
  const { restaurantSlug = '' } = useParams()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const isPreview = searchParams.get('preview') === 'true'
  const [restaurant, setRestaurant] = useState<PublicRestaurant | null>(null)
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({})
  const lastRecordedVisit = useRef<string | null>(null)

  usePageMetadata({
    title: restaurant?.name ?? 'Carta no disponible',
    description: restaurant?.description || (restaurant ? `Carta digital de ${restaurant.name}.` : 'Esta carta todavía no está publicada.'),
    imageUrl: imageUrls.cover ?? null,
    path: `/r/${restaurantSlug}`,
    noindex: !restaurant || isPreview,
  })

  useEffect(() => {
    let isCurrent = true
    void getPublishedRestaurant(restaurantSlug, isPreview)
      .then((data) => {
        if (!isCurrent) return
        setRestaurant(data)
        setActiveMenuId(data?.menus[0]?.id ?? null)
        if (!data) return
        if (!isPreview) {
          const menuId = data.menus[0]?.id ?? null
          const eventType = detectQrScan() ? 'qr_scan' : 'menu_view'
          const visitKey = `${location.key}:${restaurantSlug}:${menuId}:${eventType}`
          if (lastRecordedVisit.current !== visitKey) {
            lastRecordedVisit.current = visitKey
            void recordPublicMenuEvent(restaurantSlug, menuId, eventType)
          }
        }
        const client = getSupabaseClient()
        if (!client) return
        const images = data.menus.flatMap((menu) => menu.menu_categories.flatMap((category) => category.menu_items.flatMap((item) => item.product_images)))
        const assets = [
          ...images.map((image) => ({ key: image.id, path: image.storage_path })),
          ...(data.cover_path ? [{ key: 'cover', path: data.cover_path }] : []),
          ...(data.logo_path ? [{ key: 'logo', path: data.logo_path }] : []),
        ]
        void Promise.all(assets.map(async (asset) => {
          const { data: signed } = await client.storage.from('restaurant-media').createSignedUrl(asset.path, 3600)
          return signed ? [asset.key, signed.signedUrl] as const : null
        })).then((entries) => {
          if (isCurrent) setImageUrls(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry))))
        })
      })
      .catch(() => {
        if (isCurrent) setHasError(true)
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })
    return () => {
      isCurrent = false
    }
  }, [restaurantSlug, isPreview, location.key])

  if (isLoading) return <main className="grid min-h-screen place-items-center bg-[#f7f2e7]" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando carta" /></main>
  if (hasError) return <UnavailableMenu />
  if (!restaurant) return <UnavailableMenu unpublished />

  const menu = restaurant.menus.find((candidate) => candidate.id === activeMenuId) ?? restaurant.menus[0]

  return (
    <main className="min-h-screen text-[#25281f]" style={{ backgroundColor: restaurant.background_color }}>
      <header className="sticky top-0 z-20 border-b border-black/10 px-5 py-5 backdrop-blur-xl sm:px-8" style={{ backgroundColor: `${restaurant.background_color}e8` }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]"><ArrowLeft className="size-4" aria-hidden="true" /> Open Kofke</Link>
          <div className="flex items-center gap-3">{isPreview && <Badge>Vista previa</Badge>}{imageUrls.logo && <img src={imageUrls.logo} alt="" className="size-8 rounded-full object-cover" />}<span className="font-display text-xl">{restaurant.name}</span></div>
        </div>
      </header>
      {imageUrls.cover && <img src={imageUrls.cover} alt={`Ambiente de ${restaurant.name}`} className="h-64 w-full object-cover sm:h-80" />}
      <section className="mx-auto max-w-5xl px-5 pb-16 pt-14 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label" style={{ color: restaurant.accent_color }}>Carta digital</p>
          <h1 className="mt-5 font-display text-6xl leading-[0.9] sm:text-8xl">{menu.name}</h1>
          {restaurant.description && <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ink/55">{restaurant.description}</p>}
          {restaurant.address && <div className="mx-auto mt-7 inline-flex items-center gap-2 text-xs text-ink/45"><MapPin className="size-4" aria-hidden="true" /> {restaurant.address}</div>}
        </div>
        {restaurant.menus.length > 1 && <nav aria-label="Cartas del restaurante" className="mt-10 flex justify-center gap-2">{restaurant.menus.map((entry) => <button key={entry.id} type="button" onClick={() => setActiveMenuId(entry.id)} className={`rounded-full px-5 py-2 text-sm font-semibold ${entry.id === menu.id ? 'bg-ink text-white' : 'border border-ink/15 bg-white/45'}`}>{entry.name}</button>)}</nav>}
        <nav aria-label="Categorías de la carta" className="mt-8 flex gap-2 overflow-x-auto border-y border-ink/10 py-4 sm:justify-center">
          {menu.menu_categories.map((category) => <a key={category.id} href={`#${category.id}`} className="shrink-0 rounded-full bg-white/65 px-4 py-2 text-xs font-bold">{category.name}</a>)}
        </nav>
        <div className="mt-14 space-y-16">
          {menu.menu_categories.map((category) => (
            <section id={category.id} key={category.id} className="scroll-mt-28">
              <div className="border-b border-ink/15 pb-5"><h2 className="font-display text-4xl">{category.name}</h2>{category.description && <p className="mt-2 text-sm text-ink/50">{category.description}</p>}</div>
              <div className="divide-y divide-ink/10">
                {category.menu_items.map((item) => (
                  <article key={item.id} className="py-6 sm:py-7">
                    <div className="grid grid-cols-[1fr_auto] gap-6">
                      <div>
                        <h3 className="font-display text-2xl sm:text-3xl">{item.name}</h3>
                        {item.description && <p className="mt-2 max-w-xl text-sm leading-6 text-ink/50">{item.description}</p>}
                        {item.menu_item_dietary_labels.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{item.menu_item_dietary_labels.map(({ dietary_labels: label }) => <span key={label.id} className="rounded-full border border-black/10 bg-white/45 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.08em]">{label.name}</span>)}</div>}
                      </div>
                      <p className="pt-1 text-sm font-bold">{currency.format(item.price ?? 0)}</p>
                    </div>
                    {item.product_images[0] && imageUrls[item.product_images[0].id] && <img className="mt-5 aspect-[16/9] w-full rounded-2xl object-cover" src={imageUrls[item.product_images[0].id]} alt={item.product_images[0].alt_text ?? item.name} loading="lazy" />}
                    {item.product_variants.length > 0 && <div className="mt-5 max-w-md space-y-2">{item.product_variants.map((variant) => <div key={variant.id} className="flex justify-between border-b border-black/8 pb-2 text-xs"><span>{variant.name}</span><strong>{currency.format(variant.price)}</strong></div>)}</div>}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      <footer className="border-t border-ink/10 px-5 py-8 text-center"><p className="text-xs text-ink/35">Presentado por OPEN KOFKE</p></footer>
    </main>
  )
}

function UnavailableMenu({ unpublished = false }: { unpublished?: boolean }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f2e7] px-5 text-center">
      <div><p className="editorial-label text-olive">Carta no disponible</p><h1 className="mt-4 font-display text-5xl">{unpublished ? 'Aún se está preparando.' : 'No pudimos abrir esta carta.'}</h1><p className="mt-4 text-sm text-ink/50">Vuelve a intentarlo dentro de unos minutos.</p><Link to="/" className="mt-7 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-semibold text-white">Ir a OPEN KOFKE</Link></div>
    </main>
  )
}
