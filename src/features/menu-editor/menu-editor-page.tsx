import { ArrowRight, Check, Eye, Plus, Send } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { createCategory, createMenuItem, getRestaurantWorkspace, publishRestaurant, updateItemAvailability, type MenuEditorData } from '@/features/menu-editor/menu-service'
import { QrPanel } from '@/features/menu-editor/qr-panel'

const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export function MenuEditorPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const [data, setData] = useState<MenuEditorData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categoryName, setCategoryName] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)

  useEffect(() => {
    void getRestaurantWorkspace(restaurantId ?? undefined)
      .then((result) => {
        if (!result) {
          navigate('/app/onboarding', { replace: true })
          return
        }
        setData(result)
      })
      .catch(() => setError('No pudimos cargar tu carta. Intenta nuevamente.'))
      .finally(() => setIsLoading(false))
  }, [navigate, restaurantId])

  async function handleCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data) return
    try {
      const category = await createCategory(data.menu.id, categoryName.trim(), data.categories.length)
      setData((current) => current ? { ...current, categories: [...current.categories, category] } : current)
      setCategoryName('')
      setError(null)
    } catch {
      setError('No pudimos crear la categoría. Inténtalo nuevamente.')
    }
  }

  async function handlePublish() {
    if (!data) return
    setIsPublishing(true)
    setError(null)
    try {
      const published = !data.restaurant.is_published
      await publishRestaurant(data.menu.id, published)
      setData((current) => current ? { ...current, restaurant: { ...current.restaurant, is_published: published }, menu: { ...current.menu, is_published: published } } : current)
    } catch {
      setError('No pudimos cambiar el estado de publicación.')
    } finally {
      setIsPublishing(false)
    }
  }

  if (isLoading) return <main className="grid min-h-[60vh] place-items-center" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando carta" /></main>
  if (error && !data) return <main className="mx-auto max-w-3xl p-8"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p></main>
  if (!data) return null

  return (
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <Badge>{data.restaurant.is_published ? 'Carta publicada' : 'Borrador'}</Badge>
          <h1 className="mt-4 font-display text-5xl leading-none">{data.menu.name}</h1>
          <p className="mt-3 text-sm text-ink/50">{data.categories.length} categorías · {data.categories.reduce((total, category) => total + category.items.length, 0)} platos</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={`/r/${data.restaurant.slug}?preview=true`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-semibold"><Eye className="size-4" aria-hidden="true" /> Vista previa</Link>
          <Button onClick={() => void handlePublish()} disabled={isPublishing || data.categories.every((category) => category.items.length === 0)}><Send className="size-4" aria-hidden="true" /> {isPublishing ? 'Guardando…' : data.restaurant.is_published ? 'Despublicar' : 'Publicar carta'}</Button>
        </div>
      </div>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <section className="space-y-5" aria-label="Categorías y platos">
          {data.categories.length === 0 && (
            <Card className="p-8 text-center">
              <h2 className="font-display text-3xl">Comienza con una categoría</h2>
              <p className="mt-2 text-sm text-ink/50">Entradas, principales, postres… organiza la carta como la lee tu cliente.</p>
            </Card>
          )}
          {data.categories.map((category) => (
            <CategoryCard key={category.id} category={category} onItemAdded={(item) => setData((current) => current ? { ...current, categories: current.categories.map((categoryData) => categoryData.id === category.id ? { ...categoryData, items: [...categoryData.items, item] } : categoryData) } : current)} onAvailability={(itemId, status) => {
              void updateItemAvailability(itemId, status)
                .then(() => setData((current) => current ? { ...current, categories: current.categories.map((categoryData) => ({ ...categoryData, items: categoryData.items.map((item) => item.id === itemId ? { ...item, status } : item) })) } : current))
                .catch(() => setError('No pudimos actualizar la disponibilidad.'))
            }} />
          ))}
          <Card className="p-5">
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(event) => void handleCategory(event)}>
              <Input aria-label="Nombre de la nueva categoría" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} placeholder="Nueva categoría, por ejemplo: Entradas" required />
              <Button type="submit" className="shrink-0" disabled={categoryName.trim().length === 0}><Plus className="size-4" aria-hidden="true" /> Agregar categoría</Button>
            </form>
          </Card>
        </section>

        <aside className="space-y-5">
          <QrPanel restaurantSlug={data.restaurant.slug} published={data.restaurant.is_published} />
          <Card className="p-5">
            <p className="editorial-label text-olive">Lista de publicación</p>
            <ul className="mt-4 space-y-3 text-sm text-ink/60">
              <li className="flex gap-2"><Check className="mt-0.5 size-4 text-olive" aria-hidden="true" /> Restaurante creado</li>
              <li className="flex gap-2"><Check className="mt-0.5 size-4 text-olive" aria-hidden="true" /> Carta lista</li>
              <li className={`flex gap-2 ${data.categories.some((category) => category.items.length) ? '' : 'opacity-45'}`}><Check className="mt-0.5 size-4 text-olive" aria-hidden="true" /> Primer plato agregado</li>
            </ul>
          </Card>
        </aside>
      </div>
    </main>
  )
}

type Category = MenuEditorData['categories'][number]

function CategoryCard({ category, onItemAdded, onAvailability }: { category: Category; onItemAdded: (item: Category['items'][number]) => void; onAvailability: (itemId: string, status: 'available' | 'unavailable') => void }) {
  const [isAdding, setIsAdding] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const item = await createMenuItem(category.id, name.trim(), description.trim(), Number(price), category.items.length)
      onItemAdded(item)
      setName(''); setDescription(''); setPrice(''); setIsAdding(false); setError(null)
    } catch {
      setError('No pudimos guardar el plato. Inténtalo nuevamente.')
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
        <div><h2 className="font-display text-3xl">{category.name}</h2><p className="mt-1 text-xs text-ink/40">{category.items.length} platos</p></div>
        <Button variant="ghost" size="sm" onClick={() => setIsAdding((current) => !current)}><Plus className="size-4" aria-hidden="true" /> Agregar plato</Button>
      </div>
      <div className="divide-y divide-ink/8">
        {category.items.map((item) => (
          <article key={item.id} className="flex items-start justify-between gap-4 px-6 py-5">
            <div><h3 className="font-display text-2xl">{item.name}</h3>{item.description && <p className="mt-1 text-sm leading-6 text-ink/50">{item.description}</p>}<p className="mt-3 text-sm font-bold">{currency.format(item.price ?? 0)}</p></div>
            <button type="button" onClick={() => onAvailability(item.id, item.status === 'available' ? 'unavailable' : 'available')} className={`shrink-0 rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] ${item.status === 'available' ? 'bg-olive/10 text-olive-dark' : 'bg-ink/5 text-ink/45'}`}>{item.status === 'available' ? 'Disponible' : 'No disponible'}</button>
          </article>
        ))}
      </div>
      {isAdding && <form className="space-y-4 border-t border-ink/10 bg-ivory/45 p-6" onSubmit={(event) => void handleSubmit(event)}>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <Input aria-label="Nombre del plato" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre del plato" required />
        <Input aria-label="Descripción del plato" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Descripción breve" />
        <div className="flex gap-3"><Input aria-label="Precio en pesos chilenos" type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Precio CLP" required /><Button type="submit" disabled={!name.trim() || !price}><ArrowRight className="size-4" aria-hidden="true" /> Guardar</Button></div>
      </form>}
    </Card>
  )
}
