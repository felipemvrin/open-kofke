import { Check, ImagePlus, Save } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getRestaurantWorkspace } from '@/features/menu-editor/menu-service'
import { validateRestaurantImage } from '@/lib/image-upload'
import { getSupabaseClient } from '@/lib/supabase/client'
import type { RestaurantRow } from '@/types/database'

export function RestaurantSettingsPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const [restaurant, setRestaurant] = useState<RestaurantRow | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getRestaurantWorkspace(restaurantId ?? undefined)
      .then((data) => data ? setRestaurant(data.restaurant) : navigate('/app/onboarding', { replace: true }))
      .catch(() => setError('No pudimos cargar los datos del restaurante.'))
  }, [navigate, restaurantId])

  async function uploadImage(event: ChangeEvent<HTMLInputElement>, kind: 'logo' | 'cover') {
    const file = event.target.files?.[0]
    if (!file || !restaurant) return
    const validationError = validateRestaurantImage(file)
    if (validationError) {
      setError(validationError)
      event.target.value = ''
      return
    }
    const client = getSupabaseClient()
    if (!client) return
    setIsSaving(true)
    setError(null)
    const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const path = `${restaurant.id}/${kind}-${Date.now()}.${extension}`
    const { error: uploadError } = await client.storage.from('restaurant-media').upload(path, file, { upsert: false, contentType: file.type })
    if (uploadError) {
      setError('No pudimos subir la imagen. Usa JPG, PNG, WebP o AVIF de hasta 10 MB.')
      setIsSaving(false)
      return
    }
    const patch = kind === 'logo' ? { logo_path: path } : { cover_path: path }
    const { error: updateError } = await client.from('restaurants').update(patch).eq('id', restaurant.id)
    if (updateError) setError('La imagen se subió, pero no pudimos asociarla al restaurante.')
    else setRestaurant({ ...restaurant, ...patch })
    setIsSaving(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!restaurant) return
    setIsSaving(true); setError(null); setMessage(null)
    const client = getSupabaseClient()
    if (!client) return
    const { data, error: updateError } = await client.from('restaurants').update({
      name: restaurant.name.trim(), description: restaurant.description?.trim() || null,
      contact_email: restaurant.contact_email?.trim() || null, phone: restaurant.phone?.trim() || null,
      address: restaurant.address?.trim() || null, accent_color: restaurant.accent_color,
      background_color: restaurant.background_color,
    }).eq('id', restaurant.id).select('*').single()
    if (updateError) setError('No pudimos guardar los cambios. Revisa los datos.')
    else { setRestaurant(data); setMessage('Cambios guardados.') }
    setIsSaving(false)
  }

  if (error && !restaurant) return <main className="mx-auto max-w-3xl p-8"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p></main>
  if (!restaurant) return <main className="grid min-h-[60vh] place-items-center" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando restaurante" /></main>

  return (
    <main className="mx-auto max-w-5xl px-5 py-9 sm:px-8 lg:py-14">
      <p className="editorial-label text-olive">Identidad del restaurante</p>
      <h1 className="mt-4 font-display text-5xl">Hazlo tuyo.</h1>
      <p className="mt-3 text-sm text-ink/50">Estos datos definen cómo se presenta tu restaurante.</p>
      <form className="mt-9 grid gap-6 lg:grid-cols-[1fr_0.75fr]" onSubmit={handleSubmit}>
        <Card className="space-y-5 p-6 sm:p-8">
          <label className="block text-sm font-semibold">Nombre<Input className="mt-2" value={restaurant.name} onChange={(event) => setRestaurant({ ...restaurant, name: event.target.value })} minLength={2} required /></label>
          <label className="block text-sm font-semibold">Descripción<textarea className="mt-2 min-h-28 w-full resize-y rounded-xl border border-ink/15 bg-white/65 px-4 py-3 text-sm outline-none focus:border-olive focus:ring-3 focus:ring-olive/12" value={restaurant.description ?? ''} onChange={(event) => setRestaurant({ ...restaurant, description: event.target.value })} maxLength={500} placeholder="Cuéntanos brevemente qué hace especial a tu cocina." /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold">Correo de contacto<Input className="mt-2" type="email" value={restaurant.contact_email ?? ''} onChange={(event) => setRestaurant({ ...restaurant, contact_email: event.target.value })} /></label>
            <label className="block text-sm font-semibold">Teléfono<Input className="mt-2" type="tel" value={restaurant.phone ?? ''} onChange={(event) => setRestaurant({ ...restaurant, phone: event.target.value })} /></label>
          </div>
          <label className="block text-sm font-semibold">Dirección<Input className="mt-2" value={restaurant.address ?? ''} onChange={(event) => setRestaurant({ ...restaurant, address: event.target.value })} /></label>
          <div className="grid grid-cols-2 gap-5">
            <label className="block text-sm font-semibold">Color principal<input className="mt-2 h-12 w-full cursor-pointer rounded-xl border border-ink/15 bg-white p-1" type="color" value={restaurant.accent_color} onChange={(event) => setRestaurant({ ...restaurant, accent_color: event.target.value })} /></label>
            <label className="block text-sm font-semibold">Color de fondo<input className="mt-2 h-12 w-full cursor-pointer rounded-xl border border-ink/15 bg-white p-1" type="color" value={restaurant.background_color} onChange={(event) => setRestaurant({ ...restaurant, background_color: event.target.value })} /></label>
          </div>
        </Card>
        <div className="space-y-5">
          <Card className="p-6"><p className="font-display text-2xl">Logo</p><p className="mt-1 text-xs leading-5 text-ink/45">JPG, PNG, WebP o AVIF. Máximo 10 MB.</p><label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 bg-ivory/45 px-4 py-7 text-sm font-semibold"><ImagePlus className="size-4" aria-hidden="true" /> Elegir logo<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void uploadImage(event, 'logo')} /></label></Card>
          <Card className="p-6"><p className="font-display text-2xl">Portada</p><p className="mt-1 text-xs leading-5 text-ink/45">Imagen principal para presentar tu restaurante.</p><label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-ink/20 bg-ivory/45 px-4 py-7 text-sm font-semibold"><ImagePlus className="size-4" aria-hidden="true" /> Elegir portada<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void uploadImage(event, 'cover')} /></label></Card>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {message && <p role="status" className="flex items-center gap-2 rounded-xl bg-olive/10 p-3 text-sm text-olive-dark"><Check className="size-4" aria-hidden="true" /> {message}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={isSaving}><Save className="size-4" aria-hidden="true" /> {isSaving ? 'Guardando…' : 'Guardar cambios'}</Button>
        </div>
      </form>
    </main>
  )
}
