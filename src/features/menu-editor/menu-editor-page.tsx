import { ArrowDown, ArrowRight, ArrowUp, Check, Edit3, Eye, Palette, Plus, Send, Star, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { createCategory, createDietaryLabel, createMenu, createMenuItem, createVariant, deleteCategory, deleteMenu, deleteMenuItem, deleteProductImage, deleteVariant, getRestaurantWorkspace, publishRestaurant, setItemDietaryLabel, updateCategory, updateCategoryOrder, updateItemOrder, updateMenu, updateMenuItem, uploadProductImage, type MenuEditorData } from '@/features/menu-editor/menu-service'
import { QrPanel } from '@/features/menu-editor/qr-panel'

const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export function MenuEditorPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const menuId = searchParams.get('menu')
  const [data, setData] = useState<MenuEditorData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categoryName, setCategoryName] = useState('')
  const [isPublishing, setIsPublishing] = useState(false)
  const [isEditingMenu, setIsEditingMenu] = useState(false)
  const [menuName, setMenuName] = useState('')
  const [newMenuName, setNewMenuName] = useState('')
  const [isAddingMenu, setIsAddingMenu] = useState(false)

  useEffect(() => {
    void getRestaurantWorkspace(restaurantId ?? undefined, menuId ?? undefined)
      .then((result) => {
        if (!result) {
          navigate('/app/onboarding', { replace: true })
          return
        }
        setData(result)
        setMenuName(result.menu.name)
      })
      .catch(() => setError('No pudimos cargar tu carta. Intenta nuevamente.'))
      .finally(() => setIsLoading(false))
  }, [navigate, restaurantId, menuId])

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
      const published = !data.menu.is_published
      await publishRestaurant(data.menu.id, published)
      setData((current) => {
        if (!current) return current
        const menus = current.menus.map((menu) => menu.id === data.menu.id ? { ...menu, is_published: published } : menu)
        return { ...current, menus, restaurant: { ...current.restaurant, is_published: menus.some((menu) => menu.is_published) }, menu: current.menu.id === data.menu.id ? { ...current.menu, is_published: published } : current.menu }
      })
    } catch {
      setError('No pudimos cambiar el estado de publicación.')
    } finally {
      setIsPublishing(false)
    }
  }

  async function handleCreateMenu() {
    if (!data) return
    try {
      const menu = await createMenu(data.restaurant.id, newMenuName.trim(), data.menus.length)
      setNewMenuName(''); setIsAddingMenu(false)
      navigate(`/app/menus?restaurant=${encodeURIComponent(data.restaurant.id)}&menu=${encodeURIComponent(menu.id)}`)
    } catch { setError('No pudimos crear la carta. Prueba otro nombre.') }
  }

  async function handleDeleteMenu() {
    if (!data || data.menus.length <= 1 || !window.confirm('¿Eliminar esta carta y todo su contenido?')) return
    try {
      await deleteMenu(data.menu.id)
      navigate(`/app/menus?restaurant=${encodeURIComponent(data.restaurant.id)}`, { replace: true })
    } catch { setError('No pudimos eliminar la carta.') }
  }

  async function moveCategory(index: number, direction: -1 | 1) {
    if (!data) return
    const target = index + direction
    if (target < 0 || target >= data.categories.length) return
    const categories = [...data.categories]
    ;[categories[index], categories[target]] = [categories[target], categories[index]]
    const ordered = categories.map((category, position) => ({ ...category, position }))
    try {
      await updateCategoryOrder(ordered.map(({ id, position }) => ({ id, position })))
      setData({ ...data, categories: ordered })
    } catch { setError('No pudimos cambiar el orden de las categorías.') }
  }

  if (isLoading) return <main className="grid min-h-[60vh] place-items-center" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando carta" /></main>
  if (error && !data) return <main className="mx-auto max-w-3xl p-8"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p></main>
  if (!data) return null

  return (
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-6 border-b border-ink/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <Badge>{data.menu.is_published ? 'Carta publicada' : 'Borrador'}</Badge>
          {isEditingMenu ? <div className="mt-4 flex gap-2"><Input value={menuName} onChange={(event) => setMenuName(event.target.value)} aria-label="Nombre de la carta" /><Button onClick={() => void updateMenu(data.menu.id, { name: menuName.trim() }).then(() => { setData({ ...data, menu: { ...data.menu, name: menuName.trim() } }); setIsEditingMenu(false) }).catch(() => setError('No pudimos renombrar la carta.'))} disabled={!menuName.trim()}>Guardar</Button><Button variant="ghost" onClick={() => setIsEditingMenu(false)} aria-label="Cancelar edición"><X className="size-4" aria-hidden="true" /></Button></div> : <div className="mt-4 flex items-center gap-3"><h1 className="font-display text-5xl leading-none">{data.menu.name}</h1><Button variant="ghost" size="icon" onClick={() => setIsEditingMenu(true)} aria-label="Editar nombre de la carta"><Edit3 className="size-4" aria-hidden="true" /></Button></div>}
          <p className="mt-3 text-sm text-ink/50">{data.categories.length} categorías · {data.categories.reduce((total, category) => total + category.items.length, 0)} platos</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={`/app/menus/design?restaurant=${encodeURIComponent(data.restaurant.id)}&menu=${encodeURIComponent(data.menu.id)}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-semibold"><Palette className="size-4" aria-hidden="true" /> Estudio de diseño</Link>
          <Link to={`/r/${data.restaurant.slug}?preview=true`} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-semibold"><Eye className="size-4" aria-hidden="true" /> Vista previa</Link>
          <Button onClick={() => void handlePublish()} disabled={isPublishing || (!data.menu.is_published && data.categories.every((category) => category.items.length === 0))}><Send className="size-4" aria-hidden="true" /> {isPublishing ? 'Guardando…' : data.menu.is_published ? 'Despublicar' : 'Publicar carta'}</Button>
        </div>
      </div>
      <Card className="mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <label className="flex min-w-0 flex-1 items-center gap-3 text-sm font-semibold"><span className="shrink-0">Carta activa</span><select className="h-10 min-w-0 flex-1 rounded-xl border border-ink/15 bg-white/65 px-3 text-sm outline-none focus:border-olive" value={data.menu.id} onChange={(event) => navigate(`/app/menus?restaurant=${encodeURIComponent(data.restaurant.id)}&menu=${encodeURIComponent(event.target.value)}`)}>{data.menus.map((menu) => <option key={menu.id} value={menu.id}>{menu.name}</option>)}</select></label>
        <Button variant="secondary" size="sm" onClick={() => setIsAddingMenu((current) => !current)}><Plus className="size-4" aria-hidden="true" /> Nueva carta</Button>
        <Button variant="ghost" size="sm" className="text-red-700" disabled={data.menus.length <= 1} onClick={() => void handleDeleteMenu()}><Trash2 className="size-4" aria-hidden="true" /> Eliminar</Button>
      </Card>
      {isAddingMenu && <Card className="mt-3 p-4"><form className="flex gap-3" onSubmit={(event) => { event.preventDefault(); void handleCreateMenu() }}><Input aria-label="Nombre de la nueva carta" value={newMenuName} onChange={(event) => setNewMenuName(event.target.value)} placeholder="Ej: Almuerzo, Terraza, Vinos" required /><Button type="submit" disabled={!newMenuName.trim()}>Crear carta</Button></form></Card>}
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <section className="space-y-5" aria-label="Categorías y platos">
          {data.categories.length === 0 && (
            <Card className="p-8 text-center">
              <h2 className="font-display text-3xl">Comienza con una categoría</h2>
              <p className="mt-2 text-sm text-ink/50">Entradas, principales, postres… organiza la carta como la lee tu cliente.</p>
            </Card>
          )}
          {data.categories.map((category, index) => (
            <CategoryCard
              key={category.id}
              category={category}
              restaurantId={data.restaurant.id}
              dietaryLabels={data.dietaryLabels}
              canMoveUp={index > 0}
              canMoveDown={index < data.categories.length - 1}
              onMove={(direction) => void moveCategory(index, direction)}
              onUpdate={(updatedCategory) => setData((current) => current ? { ...current, categories: current.categories.map((entry) => entry.id === category.id ? updatedCategory : entry) } : current)}
              onDelete={() => {
                void deleteCategory(category.id)
                  .then(() => setData((current) => current ? { ...current, categories: current.categories.filter((entry) => entry.id !== category.id) } : current))
                  .catch(() => setError('No pudimos eliminar la categoría.'))
              }}
              onCreateLabel={async (name) => {
                const label = await createDietaryLabel(data.restaurant.id, name)
                setData((current) => current ? { ...current, dietaryLabels: [...current.dietaryLabels, label] } : current)
                return label
              }}
            />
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

function CategoryCard({ category, restaurantId, dietaryLabels, canMoveUp, canMoveDown, onMove, onUpdate, onDelete, onCreateLabel }: {
  category: Category
  restaurantId: string
  dietaryLabels: MenuEditorData['dietaryLabels']
  canMoveUp: boolean
  canMoveDown: boolean
  onMove: (direction: -1 | 1) => void
  onUpdate: (category: Category) => void
  onDelete: () => void
  onCreateLabel: (name: string) => Promise<MenuEditorData['dietaryLabels'][number]>
}) {
  const [isAdding, setIsAdding] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [categoryName, setCategoryName] = useState(category.name)
  const [categoryDescription, setCategoryDescription] = useState(category.description ?? '')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      const item = await createMenuItem(category.id, name.trim(), description.trim(), Number(price), category.items.length)
      onUpdate({ ...category, items: [...category.items, item] })
      setName(''); setDescription(''); setPrice(''); setIsAdding(false); setError(null)
    } catch { setError('No pudimos guardar el plato. Inténtalo nuevamente.') }
  }

  async function saveCategoryName() {
    try {
      await updateCategory(category.id, { name: categoryName.trim(), description: categoryDescription.trim() || null })
      onUpdate({ ...category, name: categoryName.trim(), description: categoryDescription.trim() || null })
      setIsEditing(false)
    } catch { setError('No pudimos guardar el nombre de la categoría.') }
  }

  async function moveItem(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= category.items.length) return
    const items = [...category.items]
    ;[items[index], items[target]] = [items[target], items[index]]
    const ordered = items.map((item, position) => ({ ...item, position }))
    try {
      await updateItemOrder(ordered.map(({ id, position }) => ({ id, position })))
      onUpdate({ ...category, items: ordered })
    } catch { setError('No pudimos cambiar el orden de los platos.') }
  }

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-6 py-5">
        <div className="min-w-0 flex-1">
          {isEditing ? <div className="grid gap-2"><Input value={categoryName} onChange={(event) => setCategoryName(event.target.value)} aria-label="Nombre de la categoría" /><Input value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} aria-label="Descripción de la categoría" placeholder="Descripción opcional" /><div className="flex gap-2"><Button size="sm" onClick={() => void saveCategoryName()} disabled={!categoryName.trim()}><Check className="size-4" aria-hidden="true" /> Guardar</Button><Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} aria-label="Cancelar edición"><X className="size-4" aria-hidden="true" /></Button></div></div> : <><h2 className="font-display text-3xl">{category.name}</h2>{category.description && <p className="mt-1 text-sm text-ink/45">{category.description}</p>}<p className="mt-1 text-xs text-ink/40">{category.items.length} platos</p></>}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onMove(-1)} disabled={!canMoveUp} aria-label="Subir categoría"><ArrowUp className="size-4" aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => onMove(1)} disabled={!canMoveDown} aria-label="Bajar categoría"><ArrowDown className="size-4" aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => void updateCategory(category.id, { is_visible: !category.is_visible }).then(() => onUpdate({ ...category, is_visible: !category.is_visible })).catch(() => setError('No pudimos cambiar la visibilidad.'))} aria-label={category.is_visible ? 'Ocultar categoría' : 'Mostrar categoría'}><Eye className={`size-4 ${category.is_visible ? '' : 'opacity-35'}`} aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} aria-label="Editar categoría"><Edit3 className="size-4" aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => { if (window.confirm('¿Eliminar esta categoría y todos sus platos?')) onDelete() }} aria-label="Eliminar categoría"><Trash2 className="size-4" aria-hidden="true" /></Button>
          <Button variant="ghost" size="sm" onClick={() => setIsAdding((current) => !current)}><Plus className="size-4" aria-hidden="true" /> Agregar plato</Button>
        </div>
      </div>
      {error && <p role="alert" className="mx-6 mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="divide-y divide-ink/8">
        {category.items.map((item, index) => (
          <MenuItemEditor
            key={item.id}
            item={item}
            restaurantId={restaurantId}
            dietaryLabels={dietaryLabels}
            canMoveUp={index > 0}
            canMoveDown={index < category.items.length - 1}
            onMove={(direction) => void moveItem(index, direction)}
            onChange={(updated) => onUpdate({ ...category, items: category.items.map((entry) => entry.id === item.id ? updated : entry) })}
            onDelete={() => {
              void deleteMenuItem(item.id).then(() => onUpdate({ ...category, items: category.items.filter((entry) => entry.id !== item.id) })).catch(() => setError('No pudimos eliminar el plato.'))
            }}
            onCreateLabel={onCreateLabel}
          />
        ))}
      </div>
      {isAdding && <form className="space-y-4 border-t border-ink/10 bg-ivory/45 p-6" onSubmit={(event) => void handleSubmit(event)}>
        <Input aria-label="Nombre del plato" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nombre del plato" required />
        <Input aria-label="Descripción del plato" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Descripción breve" />
        <div className="flex gap-3"><Input aria-label="Precio en pesos chilenos" type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="Precio CLP" required /><Button type="submit" disabled={!name.trim() || !price}><ArrowRight className="size-4" aria-hidden="true" /> Guardar</Button></div>
      </form>}
    </Card>
  )
}

type EditorItem = Category['items'][number]

function MenuItemEditor({ item, restaurantId, dietaryLabels, canMoveUp, canMoveDown, onMove, onChange, onDelete, onCreateLabel }: {
  item: EditorItem
  restaurantId: string
  dietaryLabels: MenuEditorData['dietaryLabels']
  canMoveUp: boolean
  canMoveDown: boolean
  onMove: (direction: -1 | 1) => void
  onChange: (item: EditorItem) => void
  onDelete: () => void
  onCreateLabel: (name: string) => Promise<MenuEditorData['dietaryLabels'][number]>
}) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [name, setName] = useState(item.name)
  const [description, setDescription] = useState(item.description ?? '')
  const [price, setPrice] = useState(String(item.price ?? ''))
  const [variantName, setVariantName] = useState('')
  const [variantPrice, setVariantPrice] = useState('')
  const [labelName, setLabelName] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function save() {
    try {
      const updated = await updateMenuItem(item.id, { name: name.trim(), description: description.trim() || null, price: price ? Number(price) : null })
      onChange({ ...item, ...updated }); setIsExpanded(false); setError(null)
    } catch { setError('No pudimos guardar el plato.') }
  }

  async function addVariant() {
    try {
      const variant = await createVariant(item.id, variantName.trim(), Number(variantPrice), item.variants.length)
      onChange({ ...item, variants: [...item.variants, variant] }); setVariantName(''); setVariantPrice('')
    } catch { setError('No pudimos crear la variante.') }
  }

  async function toggleLabel(labelId: string) {
    const enabled = !item.dietaryLabelIds.includes(labelId)
    try {
      await setItemDietaryLabel(item.id, labelId, enabled)
      onChange({ ...item, dietaryLabelIds: enabled ? [...item.dietaryLabelIds, labelId] : item.dietaryLabelIds.filter((id) => id !== labelId) })
    } catch { setError('No pudimos actualizar la etiqueta.') }
  }

  async function addLabel() {
    try {
      const label = await onCreateLabel(labelName.trim())
      setLabelName('')
      await setItemDietaryLabel(item.id, label.id, true)
      onChange({ ...item, dietaryLabelIds: [...item.dietaryLabelIds, label.id] })
    } catch { setError('No pudimos crear la etiqueta.') }
  }

  return (
    <article className="px-6 py-5">
      <div className="flex items-start justify-between gap-4">
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setIsExpanded((current) => !current)} aria-expanded={isExpanded}>
          <span className="flex items-center gap-2"><span className="font-display text-2xl">{item.name}</span>{item.is_featured && <Star className="size-3.5 fill-clay text-clay" aria-label="Destacado" />}</span>
          {item.description && <span className="mt-1 block text-sm leading-6 text-ink/50">{item.description}</span>}
          <span className="mt-3 block text-sm font-bold">{currency.format(item.price ?? 0)}</span>
          {item.variants.length > 0 && <span className="mt-1 block text-xs text-ink/40">{item.variants.length} variante{item.variants.length === 1 ? '' : 's'}</span>}
        </button>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => onMove(-1)} disabled={!canMoveUp} aria-label="Subir plato"><ArrowUp className="size-4" aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon" onClick={() => onMove(1)} disabled={!canMoveDown} aria-label="Bajar plato"><ArrowDown className="size-4" aria-hidden="true" /></Button>
          <button type="button" onClick={() => void updateMenuItem(item.id, { status: item.status === 'available' ? 'unavailable' : 'available' }).then((updated) => onChange({ ...item, ...updated })).catch(() => setError('No pudimos actualizar la disponibilidad.'))} className={`rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] ${item.status === 'available' ? 'bg-olive/10 text-olive-dark' : 'bg-ink/5 text-ink/45'}`}>{item.status === 'available' ? 'Disponible' : 'No disponible'}</button>
        </div>
      </div>
      {isExpanded && <div className="mt-5 space-y-5 rounded-2xl bg-ivory/50 p-5">
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <Input aria-label="Nombre del plato" value={name} onChange={(event) => setName(event.target.value)} />
        <Input aria-label="Descripción del plato" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Descripción" />
        <Input aria-label="Precio del plato" type="number" min="0" value={price} onChange={(event) => setPrice(event.target.value)} />
        <label className="flex items-center gap-3 text-sm font-semibold"><input type="checkbox" checked={item.is_featured} onChange={(event) => void updateMenuItem(item.id, { is_featured: event.target.checked }).then((updated) => onChange({ ...item, ...updated })).catch(() => setError('No pudimos actualizar el destacado.'))} /> Marcar como destacado</label>
        <Button type="button" size="sm" onClick={() => void save()}>Guardar plato</Button>

        <div className="border-t border-ink/10 pt-5"><p className="text-sm font-bold">Fotografía</p><p className="mt-1 text-xs text-ink/45">Una imagen opcional, máximo 10 MB.</p>{item.image ? <div className="mt-3 flex items-center justify-between rounded-xl bg-white/65 p-3 text-sm"><span className="truncate">{item.image.alt_text || 'Imagen cargada'}</span><Button variant="ghost" size="icon" onClick={() => void deleteProductImage(item.image!).then(() => onChange({ ...item, image: null })).catch(() => setError('No pudimos eliminar la imagen.'))} aria-label="Eliminar fotografía"><Trash2 className="size-4" aria-hidden="true" /></Button></div> : <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 bg-white/65 px-4 py-2 text-sm font-semibold"><Plus className="size-4" aria-hidden="true" /> Agregar fotografía<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadProductImage(restaurantId, item.id, file).then((image) => onChange({ ...item, image })).catch(() => setError('No pudimos subir la imagen.')) }} /></label>}</div>

        <div className="border-t border-ink/10 pt-5"><p className="text-sm font-bold">Variantes</p>
          <div className="mt-3 space-y-2">{item.variants.map((variant) => <div key={variant.id} className="flex items-center justify-between rounded-xl bg-white/65 px-3 py-2 text-sm"><span>{variant.name} · {currency.format(variant.price)}</span><button type="button" onClick={() => void deleteVariant(variant.id).then(() => onChange({ ...item, variants: item.variants.filter((entry) => entry.id !== variant.id) })).catch(() => setError('No pudimos eliminar la variante.'))} aria-label={`Eliminar variante ${variant.name}`}><Trash2 className="size-3.5" aria-hidden="true" /></button></div>)}</div>
          <div className="mt-3 flex gap-2"><Input aria-label="Nombre de variante" value={variantName} onChange={(event) => setVariantName(event.target.value)} placeholder="Ej: Media porción" /><Input aria-label="Precio de variante" type="number" min="0" className="max-w-32" value={variantPrice} onChange={(event) => setVariantPrice(event.target.value)} placeholder="Precio" /><Button size="sm" onClick={() => void addVariant()} disabled={!variantName.trim() || !variantPrice}><Plus className="size-4" aria-hidden="true" /></Button></div>
        </div>

        <div className="border-t border-ink/10 pt-5"><p className="text-sm font-bold">Etiquetas y alérgenos</p><div className="mt-3 flex flex-wrap gap-2">{dietaryLabels.map((label) => <button key={label.id} type="button" onClick={() => void toggleLabel(label.id)} className={`rounded-full border px-3 py-1 text-xs font-semibold ${item.dietaryLabelIds.includes(label.id) ? 'border-olive bg-olive text-white' : 'border-ink/15 bg-white/50'}`}>{label.name}</button>)}</div><div className="mt-3 flex gap-2"><Input aria-label="Nueva etiqueta" value={labelName} onChange={(event) => setLabelName(event.target.value)} placeholder="Vegano, sin gluten, maní…" /><Button variant="secondary" size="sm" onClick={() => void addLabel()} disabled={!labelName.trim()}>Crear</Button></div></div>
        <Button variant="ghost" size="sm" className="text-red-700" onClick={() => { if (window.confirm('¿Eliminar este plato?')) onDelete() }}><Trash2 className="size-4" aria-hidden="true" /> Eliminar plato</Button>
      </div>}
    </article>
  )
}
