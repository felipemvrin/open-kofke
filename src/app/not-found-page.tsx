import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button-variants'

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-5 text-center">
      <div>
        <p className="editorial-label text-olive">404 · Fuera de carta</p>
        <h1 className="mt-4 font-display text-7xl">Esta mesa está vacía.</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-ink/55">La página que buscas no existe o ya no está disponible.</p>
        <Link to="/" className={buttonVariants({ className: 'mt-8' })}><ArrowLeft className="size-4" aria-hidden="true" /> Volver al inicio</Link>
      </div>
    </main>
  )
}
