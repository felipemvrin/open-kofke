import { ArrowRight, Store } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getSupabaseClient } from '@/lib/supabase/client'

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function OnboardingPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [isSlugEdited, setIsSlugEdited] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    const client = getSupabaseClient()

    if (!client) {
      setError('Configura Supabase antes de crear el restaurante.')
      setIsSubmitting(false)
      return
    }

    const { data, error: createError } = await client.rpc('create_restaurant_with_owner', {
      target_restaurant_name: name.trim(),
      target_restaurant_slug: slug,
    })

    setIsSubmitting(false)

    if (createError) {
      setError(createError.code === '23505' ? 'Esa dirección ya está en uso. Prueba otra.' : 'No pudimos crear el restaurante. Revisa los datos e inténtalo nuevamente.')
      return
    }

    if (data) navigate(`/app?restaurant=${data}`, { replace: true })
  }

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center px-5 py-12 sm:px-8">
      <div className="w-full">
        <p className="editorial-label text-olive">Primer paso</p>
        <h1 className="mt-4 font-display text-5xl leading-none sm:text-6xl">Dale nombre a tu mesa.</h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-ink/55">Solo necesitamos lo esencial. Después podrás completar la identidad y los datos del restaurante.</p>
        <Card className="mt-9 p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b border-ink/10 pb-5">
            <span className="grid size-10 place-items-center rounded-full bg-olive/10 text-olive"><Store className="size-4" aria-hidden="true" /></span>
            <div><h2 className="font-display text-2xl">Tu restaurante</h2><p className="text-xs text-ink/45">Esta información aparecerá en tu carta.</p></div>
          </div>
          <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-semibold" htmlFor="restaurant-name">
              Nombre del restaurante
              <Input id="restaurant-name" className="mt-2" value={name} onChange={(event) => { const value = event.target.value; setName(value); if (!isSlugEdited) setSlug(slugify(value)) }} placeholder="Oliva" autoComplete="organization" minLength={2} maxLength={120} required />
            </label>
            <label className="block text-sm font-semibold" htmlFor="restaurant-slug">
              Dirección pública
              <span className="mt-2 flex items-center rounded-xl border border-ink/15 bg-white/65 focus-within:border-olive focus-within:ring-3 focus-within:ring-olive/12">
                <span className="pl-4 text-sm text-ink/40">openkofke.com/r/</span>
                <input id="restaurant-slug" className="h-11 min-w-0 flex-1 bg-transparent px-1 pr-4 text-sm outline-none" value={slug} onChange={(event) => { setIsSlugEdited(true); setSlug(slugify(event.target.value)) }} pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
              </span>
              <span className="mt-2 block text-xs font-normal text-ink/40">Usa solo letras, números y guiones.</span>
            </label>
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || name.trim().length < 2 || !slug}>
              {isSubmitting ? 'Creando restaurante…' : 'Crear restaurante'} <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </form>
        </Card>
      </div>
    </main>
  )
}
