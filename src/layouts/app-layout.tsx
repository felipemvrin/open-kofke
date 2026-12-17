import { Bell, LayoutDashboard, MenuSquare, Settings, Store } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { cn } from '@/lib/cn'

const navigation = [
  { label: 'Resumen', icon: LayoutDashboard, to: '/app' },
  { label: 'Restaurante', icon: Store, to: '/app/restaurant' },
  { label: 'Cartas', icon: MenuSquare, to: '/app/menus' },
  { label: 'Configuración', icon: Settings, to: '/app/settings' },
]

export function AppLayout() {
  return (
    <div className="grid min-h-screen bg-paper text-ink lg:grid-cols-[250px_1fr]">
      <aside className="hidden border-r border-ink/10 bg-ivory px-5 py-7 lg:flex lg:flex-col">
        <Wordmark className="px-2" />
        <nav aria-label="Navegación del espacio de trabajo" className="mt-12 space-y-1">
          {navigation.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/app'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink/60 transition hover:bg-ink/5 hover:text-ink',
                  isActive && 'bg-white text-ink shadow-sm',
                )
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-ink p-4 text-white">
          <p className="font-display text-xl">Tu carta, a tu manera.</p>
          <p className="mt-1 text-xs leading-5 text-white/55">Espacio preparado para la autenticación y los datos de tu restaurante.</p>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-ink/10 bg-paper px-5 sm:px-8">
          <div className="lg:hidden"><Wordmark /></div>
          <p className="hidden text-sm text-ink/50 lg:block">Espacio del restaurante</p>
          <button type="button" className="grid size-9 place-items-center rounded-full border border-ink/10" aria-label="Notificaciones">
            <Bell className="size-4" aria-hidden="true" />
          </button>
        </header>
        <Outlet />
      </div>
    </div>
  )
}
