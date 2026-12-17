import { Menu } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/cn'

export function SiteLayout() {
  return (
    <div className="min-h-screen bg-ivory">
      <a href="#main-content" className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white focus:translate-y-0">
        Ir al contenido
      </a>
      <header className="relative z-20 border-b border-ink/10 bg-ivory/85 backdrop-blur-xl">
        <nav aria-label="Navegación principal" className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Wordmark />
          <div className="hidden items-center gap-8 md:flex">
            <a className="text-sm font-medium text-ink/65 transition hover:text-ink" href="#experience">Experiencia</a>
            <a className="text-sm font-medium text-ink/65 transition hover:text-ink" href="#workflow">Para restaurantes</a>
            <Link to="/sign-in" className="text-sm font-semibold text-ink">Iniciar sesión</Link>
            <Link to="/app" className={cn(buttonVariants({ size: 'sm' }))}>Abre tu espacio de trabajo</Link>
          </div>
          <Link to="/app" className="inline-flex size-10 items-center justify-center rounded-full border border-ink/15 md:hidden" aria-label="Abrir espacio de trabajo">
            <Menu className="size-4" aria-hidden="true" />
          </Link>
        </nav>
      </header>
      <Outlet />
    </div>
  )
}
