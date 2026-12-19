import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { MenuPreview } from '@/features/menu-design/menu-preview'
import { publicPreviewData } from '@/features/menu-design/preview-data'
import { defaultDesign } from '@/features/menu-design/templates'
import type { MenuDesignSettings } from '@/features/menu-design/types'
import { getPublishedRestaurant, type PublicRestaurant } from '@/features/menu-editor/menu-service'
import { detectQrScan, recordPublicMenuEvent } from '@/features/public-menu/analytics'
import { usePageMetadata } from '@/hooks/use-page-metadata'
import { getSupabaseClient } from '@/lib/supabase/client'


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
          ...data.menus.flatMap((menu) => menu.menu_design_settings?.hero_storage_path ? [{ key: `hero-${menu.id}`, path: menu.menu_design_settings.hero_storage_path }] : []),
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
    <main className="min-h-screen bg-[#f7f2e7]">
      {isPreview && <div className="fixed right-4 top-4 z-50"><Badge>Vista previa</Badge></div>}
      {restaurant.menus.length > 1 && (
        <nav aria-label="Cartas del restaurante" className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100%-2rem)] -translate-x-1/2 gap-1 rounded-full bg-ink/90 p-1.5 shadow-2xl backdrop-blur-xl">
          {restaurant.menus.map((entry) => <button key={entry.id} type="button" onClick={() => setActiveMenuId(entry.id)} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold ${entry.id === menu.id ? 'bg-white text-ink' : 'text-white/70'}`}>{entry.name}</button>)}
        </nav>
      )}
      <MenuPreview
        data={publicPreviewData(restaurant, restaurant.menus.findIndex((entry) => entry.id === menu.id))}
        settings={(menu.menu_design_settings ?? defaultDesign(menu.id)) as MenuDesignSettings}
        imageUrls={imageUrls}
        heroImageUrl={menu.menu_design_settings?.hero_storage_path ? imageUrls[`hero-${menu.id}`] ?? null : menu.menu_design_settings?.hero_image_url ?? imageUrls.cover ?? null}
      />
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
