import { ArrowLeft, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { getPublishedRestaurant, type PublicRestaurant } from '@/features/menu-editor/menu-service'

const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export function PublicMenuPage() {
  const { restaurantSlug = '' } = useParams()
  const [searchParams] = useSearchParams()
  const isPreview = searchParams.get('preview') === 'true'
  const [restaurant, setRestaurant] = useState<PublicRestaurant | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    void getPublishedRestaurant(restaurantSlug, isPreview)
      .then(setRestaurant)
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false))
  }, [restaurantSlug, isPreview])

  if (isLoading) return <main className="grid min-h-screen place-items-center bg-[#f7f2e7]" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando carta" /></main>
  if (hasError) return <UnavailableMenu />
  if (!restaurant) return <UnavailableMenu unpublished />

  const menu = restaurant.menus[0]

  return (
    <main className="min-h-screen bg-[#f7f2e7] text-[#25281f]">
      <header className="sticky top-0 z-20 border-b border-black/10 bg-[#f7f2e7]/90 px-5 py-5 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]"><ArrowLeft className="size-4" aria-hidden="true" /> Open Kofke</Link>
          <div className="flex items-center gap-3">{isPreview && <Badge>Vista previa</Badge>}<span className="font-display text-xl">{restaurant.name}</span></div>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-5 pb-16 pt-14 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="editorial-label text-olive">Carta digital</p>
          <h1 className="mt-5 font-display text-6xl leading-[0.9] sm:text-8xl">{menu.name}</h1>
          {restaurant.description && <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ink/55">{restaurant.description}</p>}
          {restaurant.address && <div className="mx-auto mt-7 inline-flex items-center gap-2 text-xs text-ink/45"><MapPin className="size-4" aria-hidden="true" /> {restaurant.address}</div>}
        </div>
        <nav aria-label="Categorías de la carta" className="mt-12 flex gap-2 overflow-x-auto border-y border-ink/10 py-4 sm:justify-center">
          {menu.menu_categories.map((category) => <a key={category.id} href={`#${category.id}`} className="shrink-0 rounded-full bg-white/65 px-4 py-2 text-xs font-bold">{category.name}</a>)}
        </nav>
        <div className="mt-14 space-y-16">
          {menu.menu_categories.map((category) => (
            <section id={category.id} key={category.id} className="scroll-mt-28">
              <div className="border-b border-ink/15 pb-5"><h2 className="font-display text-4xl">{category.name}</h2>{category.description && <p className="mt-2 text-sm text-ink/50">{category.description}</p>}</div>
              <div className="divide-y divide-ink/10">
                {category.menu_items.map((item) => (
                  <article key={item.id} className="grid grid-cols-[1fr_auto] gap-6 py-6 sm:py-7">
                    <div><h3 className="font-display text-2xl sm:text-3xl">{item.name}</h3>{item.description && <p className="mt-2 max-w-xl text-sm leading-6 text-ink/50">{item.description}</p>}</div>
                    <p className="pt-1 text-sm font-bold">{currency.format(item.price ?? 0)}</p>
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
