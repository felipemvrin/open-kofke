import { ArrowUpRight, Eye, MenuSquare, QrCode, Smartphone, Store } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { getRestaurantAnalytics, type AnalyticsSummary } from '@/features/dashboard/analytics-service'
import { getSupabaseClient } from '@/lib/supabase/client'

const setupSteps = [
  { icon: Store, title: 'Crea tu restaurante', detail: 'Nombre, datos de contacto e identidad visual' },
  { icon: MenuSquare, title: 'Arma tu carta', detail: 'Categorías, platos, precios y disponibilidad' },
  { icon: QrCode, title: 'Publica y comparte', detail: 'Vista previa, URL permanente y código QR' },
]

export function DashboardPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const client = getSupabaseClient()
  const [restaurantName, setRestaurantName] = useState<string | null>(client ? null : 'Tu espacio de trabajo')
  const [isLoading, setIsLoading] = useState(Boolean(client))
  const [loadError, setLoadError] = useState(false)
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null)

  useEffect(() => {
    if (!client) return

    let restaurantQuery = client.from('restaurants').select('id, name').order('created_at').order('id').limit(1)
    if (restaurantId) restaurantQuery = restaurantQuery.eq('id', restaurantId)
    void Promise.resolve(restaurantQuery.maybeSingle()).then(({ data, error }) => {
      if (error) {
        setLoadError(true)
        setIsLoading(false)
        return
      }

      if (!data) {
        navigate('/app/onboarding', { replace: true })
        return
      }
      setRestaurantName(data.name)
      void getRestaurantAnalytics(data.id).then(setAnalytics).catch(() => setAnalytics(null))
      setIsLoading(false)
    }).catch(() => {
      setLoadError(true)
      setIsLoading(false)
    })
  }, [client, navigate, restaurantId])

  if (isLoading) {
    return <main className="grid min-h-[60vh] place-items-center" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando restaurante" /></main>
  }

  if (loadError) {
    return <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">No pudimos cargar tu restaurante. Inténtalo nuevamente más tarde.</p></main>
  }

  return (
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <Badge>Base lista</Badge>
          <h1 className="mt-4 font-display text-5xl leading-none sm:text-6xl">{restaurantName}.</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ink/55">Un punto de partida claro para una plataforma rápida y segura, con espacios independientes para cada restaurante.</p>
        </div>
        <span className="inline-flex items-center gap-2 self-start text-sm font-semibold text-olive sm:self-auto">Siguiente: inicia sesión y crea tu restaurante <ArrowUpRight className="size-4" aria-hidden="true" /></span>
      </div>
      {analytics && <section aria-labelledby="analytics-title" className="mt-10">
        <div className="flex items-center justify-between"><h2 id="analytics-title" className="font-display text-3xl">Últimos 7 días</h2><span className="editorial-label text-ink/35">Rendimiento</span></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Card className="p-6"><div className="flex items-center justify-between"><Eye className="size-4 text-olive" aria-hidden="true" /><span className="text-xs text-ink/35">Vistas</span></div><p className="mt-5 font-display text-4xl">{analytics.views}</p><p className="mt-1 text-xs text-ink/40">Accesos directos a la carta</p></Card>
          <Card className="p-6"><div className="flex items-center justify-between"><QrCode className="size-4 text-clay" aria-hidden="true" /><span className="text-xs text-ink/35">QR</span></div><p className="mt-5 font-display text-4xl">{analytics.scans}</p><p className="mt-1 text-xs text-ink/40">Aperturas desde códigos QR</p></Card>
          <Card className="p-6"><div className="flex items-center justify-between"><Smartphone className="size-4 text-olive" aria-hidden="true" /><span className="text-xs text-ink/35">Móvil</span></div><p className="mt-5 font-display text-4xl">{analytics.mobileShare}%</p><p className="mt-1 text-xs text-ink/40">De todas las visitas registradas</p></Card>
        </div>
        <Card className="mt-4 p-6"><div className="flex h-28 items-end gap-2" aria-label="Visitas por día">{analytics.daily.map((day) => { const value = day.views + day.scans; const maximum = Math.max(1, ...analytics.daily.map((entry) => entry.views + entry.scans)); return <div key={day.date} className="flex flex-1 flex-col items-center gap-2"><span className="w-full rounded-t-lg bg-olive/65 transition" style={{ height: `${Math.max(6, (value / maximum) * 80)}px` }} title={`${day.date}: ${value}`} /><span className="text-[0.6rem] text-ink/35">{day.date.slice(8)}</span></div> })}</div></Card>
      </section>}
      <section aria-labelledby="setup-title" className="mt-12">
        <div className="flex items-center justify-between">
          <h2 id="setup-title" className="font-display text-3xl">Tres pasos para publicar</h2>
          <span className="editorial-label text-ink/40">01 — 03</span>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {setupSteps.map(({ icon: Icon, title, detail }, index) => (
            <Card key={title} className="group p-6 transition hover:-translate-y-0.5 hover:border-olive/35">
              <div className="flex items-start justify-between">
                <span className="grid size-10 place-items-center rounded-full bg-olive/10 text-olive-dark"><Icon className="size-4" aria-hidden="true" /></span>
                <span className="font-display text-2xl italic text-ink/25">0{index + 1}</span>
              </div>
              <h3 className="mt-8 font-display text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/50">{detail}</p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}
