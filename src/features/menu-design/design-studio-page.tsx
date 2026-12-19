import { ArrowLeft, Check, ChevronRight, ImagePlus, Laptop, Monitor, RotateCcw, Save, Smartphone } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getRestaurantWorkspace, type MenuEditorData } from '@/features/menu-editor/menu-service'
import { getMenuDesign, removeHeroImage, saveMenuDesign, uploadHeroImage } from '@/features/menu-design/design-service'
import { MenuEditorPreview } from '@/features/menu-design/menu-preview'
import { fontOptions, heroLibrary, templates } from '@/features/menu-design/templates'
import type { MenuDesignSettings, TemplateId } from '@/features/menu-design/types'
import { getSupabaseClient } from '@/lib/supabase/client'

const fontClass = (font: string) => {
  if (font.includes('Cormorant')) return 'font-cormorant'
  if (font.includes('Playfair')) return 'font-playfair'
  if (font.includes('DM Serif')) return 'font-dm-serif'
  if (font.includes('Libre')) return 'font-libre'
  if (font === 'Lora') return 'font-lora'
  if (font.includes('Instrument')) return 'font-instrument'
  if (font === 'Inter') return 'font-inter'
  if (font === 'DM Sans') return 'font-dm-sans'
  if (font === 'Montserrat') return 'font-montserrat'
  if (font === 'Jost') return 'font-jost'
  return 'font-display'
}

type Viewport = 'desktop' | 'tablet' | 'mobile'
type DetailPanel = 'edition' | 'typography' | 'hero' | 'layout'

async function resolveHeroImageUrl(settings: MenuDesignSettings) {
  if (!settings.hero_storage_path) return settings.hero_image_url
  const client = getSupabaseClient()
  if (!client) return settings.hero_image_url
  const { data } = await client.storage.from('restaurant-media').createSignedUrl(settings.hero_storage_path, 3600)
  return data?.signedUrl ?? settings.hero_image_url
}

export function DesignStudioPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant') ?? undefined
  const menuId = searchParams.get('menu') ?? undefined
  const [data, setData] = useState<MenuEditorData | null>(null)
  const [settings, setSettings] = useState<MenuDesignSettings | null>(null)
  const [previousSettings, setPreviousSettings] = useState<MenuDesignSettings | null>(null)
  const [savedSettings, setSavedSettings] = useState<MenuDesignSettings | null>(null)
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null)
  const [itemImageUrls, setItemImageUrls] = useState<Record<string, string>>({})
  const [viewport, setViewport] = useState<Viewport>('desktop')
  const [detailPanel, setDetailPanel] = useState<DetailPanel>('edition')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    void getRestaurantWorkspace(restaurantId, menuId)
      .then(async (workspace) => {
        if (!workspace) {
          navigate('/app/onboarding', { replace: true })
          return null
        }
        const design = await getMenuDesign(workspace.menu.id)
        setData(workspace)
        setSettings(design)
        const client = getSupabaseClient()
        if (client) {
          const images = workspace.categories.flatMap((category) => category.items).flatMap((item) => item.image ? [{ id: item.image.id, path: item.image.storage_path }] : [])
          const signedImages = await Promise.all(images.map(async (image) => {
            const signed = await client.storage.from('restaurant-media').createSignedUrl(image.path, 3600)
            return signed.data ? [image.id, signed.data.signedUrl] as const : null
          }))
          setItemImageUrls(Object.fromEntries(signedImages.filter((entry): entry is readonly [string, string] => Boolean(entry))))
        }
        setSavedSettings(design)
        setHeroImageUrl(await resolveHeroImageUrl(design))
      })
      .catch(() => setError('No pudimos abrir el estudio de diseño.'))
      .finally(() => setIsLoading(false))
  }, [menuId, navigate, restaurantId])

  function updateDesign(patch: Partial<MenuDesignSettings>, remember = true) {
    if (!settings) return
    const obsoleteUndoPath = remember ? previousSettings?.hero_storage_path : null
    if (obsoleteUndoPath && obsoleteUndoPath !== settings.hero_storage_path && obsoleteUndoPath !== savedSettings?.hero_storage_path) {
      void removeHeroImage(obsoleteUndoPath).catch(() => undefined)
    }
    if (remember) setPreviousSettings(settings)
    setSettings({ ...settings, ...patch })
    if (patch.hero_image_url !== undefined) setHeroImageUrl(patch.hero_image_url)
    setMessage(null)
  }

  function selectTemplate(templateId: TemplateId) {
    if (!settings) return
    const template = templates.find((entry) => entry.id === templateId)
    if (!template) return
    updateDesign({ template_id: templateId, ...template.defaults, hero_image_url: settings.hero_image_url, hero_storage_path: settings.hero_storage_path })
    previewRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function undo() {
    if (!previousSettings) return
    const discardedPath = settings?.hero_storage_path
    if (discardedPath && discardedPath !== previousSettings.hero_storage_path && discardedPath !== savedSettings?.hero_storage_path) {
      void removeHeroImage(discardedPath).catch(() => undefined)
    }
    setSettings(previousSettings)
    void resolveHeroImageUrl(previousSettings).then(setHeroImageUrl)
    setPreviousSettings(null)
    setMessage('Diseño anterior restaurado.')
  }

  async function save() {
    if (!settings) return
    setIsSaving(true)
    setError(null)
    try {
      const saved = await saveMenuDesign(settings)
      setSettings(saved)
      setSavedSettings(saved)
      setPreviousSettings(null)
      const obsoletePaths = new Set([savedSettings?.hero_storage_path, settings.hero_storage_path, previousSettings?.hero_storage_path])
      obsoletePaths.delete(saved.hero_storage_path)
      for (const path of obsoletePaths) if (path) void removeHeroImage(path).catch(() => undefined)
      setMessage('Diseño guardado.')
    } catch {
      setError('No pudimos guardar el diseño. Revisa tu conexión e inténtalo nuevamente.')
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadHero(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file || !data) return
    setError(null)
    setMessage(null)
    try {
      const path = await uploadHeroImage(data.restaurant.id, data.menu.id, file)
      const client = getSupabaseClient()
      const signed = client ? (await client.storage.from('restaurant-media').createSignedUrl(path, 3600)).data : null
      updateDesign({ hero_storage_path: path, hero_image_url: null })
      setHeroImageUrl(signed?.signedUrl ?? null)
      setMessage('Imagen de portada lista para guardar.')
    } catch {
      setError('No pudimos subir la portada. Usa JPG, PNG, WebP o AVIF de hasta 10 MB.')
    } finally {
      event.target.value = ''
    }
  }

  if (isLoading) return <main className="grid min-h-screen place-items-center bg-[#e8e6df]" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando estudio" /></main>
  if (error && (!data || !settings)) return <main className="mx-auto max-w-3xl p-8"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p></main>
  if (!data || !settings) return null

  const dirty = JSON.stringify(settings) !== JSON.stringify(savedSettings)
  const previewWidth = viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '760px' : '1200px'
  const selectedTemplate = templates.find((template) => template.id === settings.template_id)!

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#e9e7e0]">
      <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-paper/95 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to={`/app/menus?restaurant=${encodeURIComponent(data.restaurant.id)}&menu=${encodeURIComponent(data.menu.id)}`} className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/10" aria-label="Volver al editor"><ArrowLeft className="size-4" aria-hidden="true" /></Link>
          <div className="min-w-0"><p className="truncate font-display text-xl">Estudio de diseño</p><p className="truncate text-[0.65rem] text-ink/45">{data.menu.name} · {selectedTemplate.name}</p></div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={dirty ? 'border-clay/30 bg-clay/10 text-clay' : ''}>{dirty ? 'Sin guardar' : 'Guardado'}</Badge>
          <Button variant="ghost" size="icon" onClick={undo} disabled={!previousSettings} aria-label="Restaurar diseño anterior"><RotateCcw className="size-4" aria-hidden="true" /></Button>
          <Button size="sm" onClick={() => void save()} disabled={!dirty || isSaving}><Save className="size-4" aria-hidden="true" /> {isSaving ? 'Guardando…' : 'Guardar'}</Button>
        </div>
      </header>
      {error && <p role="alert" className="m-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="m-4 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark">{message}</p>}

      <div className="grid min-h-[calc(100vh-7.5rem)] xl:grid-cols-[250px_minmax(0,1fr)_280px]">
        <aside className="border-r border-ink/10 bg-paper p-4 xl:overflow-y-auto">
          <p className="editorial-label text-olive">1 · Dirección visual</p>
          <h2 className="mt-2 font-display text-2xl">Elige una identidad</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-1">
            {templates.map((template) => <button key={template.id} type="button" onClick={() => selectTemplate(template.id)} className={`group overflow-hidden rounded-2xl border text-left transition ${settings.template_id === template.id ? 'border-olive ring-2 ring-olive/15' : 'border-ink/10 hover:border-ink/25'}`}>
              <div className={`relative aspect-[4/3] overflow-hidden ${template.thumbnailClass}`}>
                <div className="absolute inset-x-4 top-4 h-1 w-12 bg-current opacity-45" />
                <div className="absolute inset-x-4 top-8 h-3 w-24 bg-current opacity-80" />
                <div className="absolute bottom-4 left-4 right-4 space-y-2"><span className="block h-1 w-full bg-current opacity-25" /><span className="block h-1 w-3/4 bg-current opacity-25" /></div>
                {settings.template_id === template.id && <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-olive text-white"><Check className="size-3.5" aria-hidden="true" /></span>}
              </div>
              <div className="bg-white px-3 py-3"><p className="font-display text-lg leading-none">{template.name}</p><p className="mt-1 text-[0.58rem] uppercase tracking-[0.12em] text-ink/38">{template.eyebrow}</p></div>
            </button>)}
          </div>
        </aside>

        <section className="min-w-0 bg-[#d9d6ce]">
          <div className="sticky top-[65px] z-20 flex items-center justify-between border-b border-ink/10 bg-[#e3e0d9]/95 px-4 py-2 backdrop-blur-xl">
            <div className="flex items-center gap-1 rounded-full bg-white/65 p-1"><button type="button" className={`grid size-8 place-items-center rounded-full ${viewport === 'desktop' ? 'bg-ink text-white' : ''}`} onClick={() => setViewport('desktop')} aria-label="Vista escritorio"><Monitor className="size-4" aria-hidden="true" /></button><button type="button" className={`grid size-8 place-items-center rounded-full ${viewport === 'tablet' ? 'bg-ink text-white' : ''}`} onClick={() => setViewport('tablet')} aria-label="Vista tablet"><Laptop className="size-4" aria-hidden="true" /></button><button type="button" className={`grid size-8 place-items-center rounded-full ${viewport === 'mobile' ? 'bg-ink text-white' : ''}`} onClick={() => setViewport('mobile')} aria-label="Vista móvil"><Smartphone className="size-4" aria-hidden="true" /></button></div>
            <span className="hidden text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-ink/40 sm:inline">Previsualización en tiempo real</span>
            <Link to={`/r/${data.restaurant.slug}?preview=true`} target="_blank" rel="noreferrer" className="text-xs font-bold text-ink">Abrir publicada ↗</Link>
          </div>
          <div ref={previewRef} className="h-[calc(100vh-8rem)] overflow-auto p-4 sm:p-8">
            <div className="mx-auto overflow-hidden rounded-[1.25rem] shadow-[0_30px_80px_rgba(30,32,27,.22)] transition-[width] duration-300" style={{ width: viewport === 'desktop' ? 'min(100%, 1200px)' : previewWidth }}>
              <MenuEditorPreview data={data} settings={settings} heroImageUrl={heroImageUrl} imageUrls={itemImageUrls} />
            </div>
          </div>
        </section>

        <aside className="border-l border-ink/10 bg-paper p-4 xl:overflow-y-auto">
          <p className="editorial-label text-olive">2 · Detalles</p>
          <h2 className="mt-2 font-display text-2xl">Personaliza la carta</h2>
          <div className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-ink/5 p-1" role="tablist" aria-label="Ajustes de diseño">{([{ id: 'edition', label: 'Color' }, { id: 'typography', label: 'Tipo' }, { id: 'hero', label: 'Portada' }, { id: 'layout', label: 'Forma' }] as const).map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={detailPanel === tab.id} className={`rounded-lg py-2 text-[0.62rem] font-bold uppercase tracking-[0.05em] ${detailPanel === tab.id ? 'bg-white text-ink shadow-sm' : 'text-ink/45'}`} onClick={() => setDetailPanel(tab.id)}>{tab.label}</button>)}</div>

          {detailPanel === 'edition' && <ControlSection title="Edición">
            <div className="grid grid-cols-2 gap-2"><button type="button" className={`rounded-xl border px-3 py-3 text-sm font-semibold ${settings.color_mode === 'light' ? 'border-olive bg-olive/10 text-olive-dark' : 'border-ink/10 bg-white'}`} onClick={() => updateDesign({ color_mode: 'light' })}>Light Edition</button><button type="button" className={`rounded-xl border px-3 py-3 text-sm font-semibold ${settings.color_mode === 'dark' ? 'border-olive bg-ink text-white' : 'border-ink/10 bg-white'}`} onClick={() => updateDesign({ color_mode: 'dark' })}>Dark Edition</button></div>
          </ControlSection>}

          {detailPanel === 'typography' && <ControlSection title="Tipografías">
            <FontSelect label="Títulos" value={settings.title_font} onChange={(value) => updateDesign({ title_font: value as MenuDesignSettings['title_font'] })} />
            <FontSelect label="Categorías" value={settings.category_font} onChange={(value) => updateDesign({ category_font: value as MenuDesignSettings['category_font'] })} />
            <FontSelect label="Platos" value={settings.item_font} onChange={(value) => updateDesign({ item_font: value as MenuDesignSettings['item_font'] })} />
            <FontSelect label="Descripciones" value={settings.description_font} onChange={(value) => updateDesign({ description_font: value as MenuDesignSettings['description_font'] })} />
            <FontSelect label="Precios" value={settings.price_font} onChange={(value) => updateDesign({ price_font: value as MenuDesignSettings['price_font'] })} />
          </ControlSection>}

          {detailPanel === 'hero' && <ControlSection title="Portada">
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/20 bg-white/55 px-3 py-4 text-xs font-bold"><ImagePlus className="size-4" aria-hidden="true" /> Subir fotografía<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void uploadHero(event)} /></label>
            <div className="grid grid-cols-3 gap-2">{heroLibrary.map((image) => <button key={image.url} type="button" title={image.name} onClick={() => updateDesign({ hero_image_url: image.url, hero_storage_path: null })} className={`aspect-square overflow-hidden rounded-lg border-2 ${settings.hero_image_url === image.url ? 'border-olive' : 'border-transparent'}`}><img src={image.url} alt={image.name} className="h-full w-full object-cover" loading="lazy" /></button>)}</div>
            <label className="block text-xs font-bold">Alto<select className="mt-1 h-10 w-full rounded-xl border border-ink/15 bg-white px-3 text-sm" value={settings.hero_height} onChange={(event) => updateDesign({ hero_height: event.target.value as MenuDesignSettings['hero_height'] })}><option value="short">Compacto</option><option value="medium">Medio</option><option value="tall">Editorial</option></select></label>
            <label className="block text-xs font-bold">Encuadre<select className="mt-1 h-10 w-full rounded-xl border border-ink/15 bg-white px-3 text-sm" value={settings.hero_position} onChange={(event) => updateDesign({ hero_position: event.target.value as MenuDesignSettings['hero_position'] })}><option value="top">Arriba</option><option value="center">Centro</option><option value="bottom">Abajo</option><option value="left">Izquierda</option><option value="right">Derecha</option></select></label>
            <label className="block text-xs font-bold">Oscurecer imagen<input className="mt-2 w-full accent-olive" type="range" min="0" max="80" value={settings.hero_overlay} onChange={(event) => updateDesign({ hero_overlay: Number(event.target.value) })} /><span className="float-right text-ink/40">{settings.hero_overlay}%</span></label>
            <label className="flex items-center justify-between text-xs font-bold"><span>Mostrar título</span><input type="checkbox" checked={settings.hero_show_title} onChange={(event) => updateDesign({ hero_show_title: event.target.checked })} className="accent-olive" /></label>
            <label className="block text-xs font-bold">Subtítulo<Input className="mt-1" value={settings.hero_subtitle ?? ''} onChange={(event) => updateDesign({ hero_subtitle: event.target.value })} placeholder="Una experiencia de temporada…" /></label>
            <div><p className="text-xs font-bold">Alineación</p><div className="mt-2 flex gap-1">{(['left', 'center', 'right'] as const).map((alignment) => <button type="button" key={alignment} className={`flex-1 rounded-lg border py-2 text-xs font-bold ${settings.hero_alignment === alignment ? 'border-olive bg-olive/10' : 'border-ink/10'}`} onClick={() => updateDesign({ hero_alignment: alignment })}>{alignment === 'left' ? 'Izq.' : alignment === 'center' ? 'Centro' : 'Der.'}</button>)}</div></div>
          </ControlSection>}

          {detailPanel === 'layout' && <ControlSection title="Composición">
            <div><p className="text-xs font-bold">Alineación del contenido</p><div className="mt-2 flex gap-1">{(['left', 'center', 'right'] as const).map((alignment) => <button type="button" key={alignment} className={`flex-1 rounded-lg border py-2 text-xs font-bold ${settings.content_alignment === alignment ? 'border-olive bg-olive/10' : 'border-ink/10'}`} onClick={() => updateDesign({ content_alignment: alignment })}>{alignment === 'left' ? 'Izq.' : alignment === 'center' ? 'Centro' : 'Der.'}</button>)}</div></div>
            <label className="block text-xs font-bold">Espaciado<input className="mt-2 w-full accent-olive" type="range" min="75" max="140" value={settings.spacing_scale} onChange={(event) => updateDesign({ spacing_scale: Number(event.target.value) })} /><span className="float-right text-ink/40">{settings.spacing_scale}%</span></label>
            <label className="block text-xs font-bold">Radio de bordes<input className="mt-2 w-full accent-olive" type="range" min="0" max="32" value={settings.border_radius} onChange={(event) => updateDesign({ border_radius: Number(event.target.value) })} /><span className="float-right text-ink/40">{settings.border_radius}px</span></label>
            <label className="block text-xs font-bold">Color de acento<input className="mt-2 h-11 w-full rounded-xl border border-ink/10 bg-white p-1" type="color" value={settings.accent_color} onChange={(event) => updateDesign({ accent_color: event.target.value })} /></label>
          </ControlSection>}
        </aside>
      </div>
    </main>
  )
}

function ControlSection({ title, children }: { title: string; children: ReactNode }) {
  return <section className="border-b border-ink/10 py-5"><h3 className="font-display text-xl">{title}</h3><div className="mt-4 space-y-4">{children}</div></section>
}

function FontSelect({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className="block text-xs font-bold"><span>{label}</span><div className="relative mt-1"><select className={`h-11 w-full appearance-none rounded-xl border border-ink/15 bg-white px-3 pr-8 text-base ${fontClass(value)}`} value={value} onChange={(event) => onChange(event.target.value)}>{fontOptions.map((font) => <option key={font} value={font}>{font}</option>)}</select><ChevronRight className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 rotate-90 text-ink/35" aria-hidden="true" /></div></label>
}
