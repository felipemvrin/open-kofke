import { ArrowUpRight, Image, MenuSquare, QrCode, Store } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const setupSteps = [
  { icon: Store, title: 'Perfil del restaurante', detail: 'Identidad, contacto e información de apertura' },
  { icon: MenuSquare, title: 'Primera carta', detail: 'Categorías, platos, precios y disponibilidad' },
  { icon: Image, title: 'Identidad visual', detail: 'Logo, colores, imagen de portada y tipografía' },
  { icon: QrCode, title: 'Publica y comparte', detail: 'URL permanente de la carta y código QR descargable' },
]

export function DashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <Badge>Base lista</Badge>
          <h1 className="mt-4 font-display text-5xl leading-none sm:text-6xl">Tu espacio de trabajo.</h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-ink/55">Un punto de partida claro para una plataforma rápida y segura, con espacios independientes para cada restaurante.</p>
        </div>
        <span className="inline-flex items-center gap-2 self-start text-sm font-semibold text-olive sm:self-auto">Siguiente: autenticación <ArrowUpRight className="size-4" aria-hidden="true" /></span>
      </div>
      <section aria-labelledby="setup-title" className="mt-12">
        <div className="flex items-center justify-between">
          <h2 id="setup-title" className="font-display text-3xl">Ruta de entrega del MVP</h2>
          <span className="editorial-label text-ink/40">01 — 04</span>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
