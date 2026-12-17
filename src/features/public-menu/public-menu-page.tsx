import { ArrowLeft, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

export function PublicMenuPage() {
  const { restaurantSlug = 'restaurant' } = useParams()
  const restaurantName = restaurantSlug.replaceAll('-', ' ')

  return (
    <main className="min-h-screen bg-[#f7f2e7] text-[#25281f]">
      <header className="border-b border-black/10 px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]"><ArrowLeft className="size-4" aria-hidden="true" /> Open Kofke</Link>
          <span className="font-display text-lg italic">Vista previa de la carta</span>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-5 py-16 text-center sm:py-24">
        <p className="editorial-label text-olive">Cocina de temporada · Santiago</p>
        <h1 className="mt-6 font-display text-6xl capitalize leading-[0.9] sm:text-8xl">{restaurantName}</h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-ink/55">La ruta pública, optimizada para móviles, ya está lista. Los datos del restaurante y los controles de publicación llegarán con la gestión de cartas.</p>
        <div className="mx-auto mt-10 inline-flex items-center gap-2 text-xs text-ink/45"><MapPin className="size-4" aria-hidden="true" /> URL permanente: /r/{restaurantSlug}</div>
      </section>
    </main>
  )
}
