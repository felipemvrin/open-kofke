import { ArrowRight, Check, Crown, InfinityIcon, Sparkles } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getBillingOverview } from '@/features/billing/billing-service'
import type { OrganizationPlanRow, SubscriptionPlanRow } from '@/types/database'

export function BillingPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const restaurantId = searchParams.get('restaurant')
  const [current, setCurrent] = useState<OrganizationPlanRow | null>(null)
  const [plans, setPlans] = useState<SubscriptionPlanRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getBillingOverview(restaurantId ?? undefined)
      .then((data) => {
        if (!data?.current) {
          navigate('/app/onboarding', { replace: true })
          return
        }
        setCurrent(data.current)
        setPlans(data.plans)
      })
      .catch(() => setError('No pudimos cargar tu plan. Intenta nuevamente.'))
      .finally(() => setIsLoading(false))
  }, [navigate, restaurantId])

  if (isLoading) return <main className="grid min-h-[60vh] place-items-center" aria-busy="true"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando plan" /></main>
  if (error || !current) return <main className="mx-auto max-w-4xl p-8"><p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error ?? 'No encontramos un plan activo.'}</p></main>

  const itemUsage = current.item_count / current.max_items_per_restaurant
  const menuUsage = current.menu_count / (current.max_menus_per_restaurant * Math.max(current.restaurant_count, 1))
  const restaurantUsage = current.restaurant_count / current.max_restaurants

  return (
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div><p className="editorial-label text-olive">Plan y uso</p><h1 className="mt-4 font-display text-5xl leading-none">Crece a tu ritmo.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-ink/50">Los límites del plan protegen el rendimiento del servicio y mantienen una experiencia clara.</p></div>
        <Badge>{current.status === 'trialing' ? 'Prueba gratuita' : current.status === 'active' ? 'Plan activo' : 'Revisar suscripción'}</Badge>
      </div>

      <div className="mt-9 grid gap-4 lg:grid-cols-3">
        <UsageCard label="Restaurantes" value={current.restaurant_count} limit={current.max_restaurants} progress={restaurantUsage} />
        <UsageCard label="Cartas" value={current.menu_count} limit={current.max_menus_per_restaurant * Math.max(current.restaurant_count, 1)} progress={menuUsage} />
        <UsageCard label="Platos" value={current.item_count} limit={current.max_items_per_restaurant * Math.max(current.restaurant_count, 1)} progress={itemUsage} />
      </div>

      <section aria-labelledby="plans-title" className="mt-12">
        <div className="flex items-center justify-between"><h2 id="plans-title" className="font-display text-3xl">Planes disponibles</h2><span className="editorial-label text-ink/35">Sin compromiso</span></div>
        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          {plans.map((plan, index) => {
            const isCurrent = plan.id === current.plan_id
            const Icon = index === 0 ? Sparkles : index === 1 ? Crown : InfinityIcon
            return <Card key={plan.id} className={`flex flex-col p-6 ${isCurrent ? 'border-olive bg-olive/5' : ''}`}>
              <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-full bg-olive/10 text-olive"><Icon className="size-4" aria-hidden="true" /></span>{isCurrent && <Badge>Tu plan</Badge>}</div>
              <h3 className="mt-7 font-display text-3xl">{plan.name}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-ink/50">{plan.description}</p>
              <ul className="mt-6 space-y-3 text-sm text-ink/60"><PlanFeature>Hasta {plan.max_restaurants} restaurante{plan.max_restaurants === 1 ? '' : 's'}</PlanFeature><PlanFeature>{plan.max_menus_per_restaurant} cartas por restaurante</PlanFeature><PlanFeature>{plan.max_items_per_restaurant} platos por restaurante</PlanFeature><PlanFeature>{plan.analytics_retention_days} días de analítica</PlanFeature></ul>
              <Button className="mt-8 w-full" variant={isCurrent ? 'secondary' : 'primary'} disabled={isCurrent}>{isCurrent ? 'Plan actual' : 'Próximamente'} {!isCurrent && <ArrowRight className="size-4" aria-hidden="true" />}</Button>
            </Card>
          })}
        </div>
      </section>
      <Card className="mt-8 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"><div><p className="font-display text-2xl">Facturación independiente</p><p className="mt-1 text-sm text-ink/50">Stripe o el proveedor definitivo se conectará sin modificar las reglas del plan.</p></div><span className="rounded-full bg-ink/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-ink/45">Próxima etapa</span></Card>
    </main>
  )
}

function UsageCard({ label, value, limit, progress }: { label: string; value: number; limit: number; progress: number }) {
  const percent = Math.min(100, Math.round(progress * 100))
  return <Card className="p-6"><div className="flex items-center justify-between"><p className="text-sm font-bold">{label}</p><span className="text-xs text-ink/40">{value} / {limit}</span></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-ink/8"><span className={`block h-full rounded-full ${percent >= 90 ? 'bg-clay' : 'bg-olive'}`} style={{ width: `${percent}%` }} /></div><p className="mt-3 text-xs text-ink/40">{percent >= 100 ? 'Límite alcanzado' : `${100 - percent}% disponible`}</p></Card>
}

function PlanFeature({ children }: { children: ReactNode }) {
  return <li className="flex items-center gap-2"><Check className="size-4 text-olive" aria-hidden="true" /> {children}</li>
}
