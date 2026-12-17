import { LayoutDashboard, LogOut, MenuSquare, Settings, Store } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { useAuth } from '@/features/auth/use-auth'
import { cn } from '@/lib/cn'

const navigation = [
  { label: 'Resumen', icon: LayoutDashboard, to: '/app' },
  { label: 'Restaurante', icon: Store, to: '/app/restaurant' },
  { label: 'Cartas', icon: MenuSquare, to: '/app/menus' },
  { label: 'Configuración', icon: Settings, to: '/app/settings' },
]

export function AppLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const restaurantId = new URLSearchParams(location.search).get('restaurant')
  const [signOutError, setSignOutError] = useState(false)

  async function handleSignOut() {
    setSignOutError(false)
    try {
      await signOut()
      navigate('/', { replace: true })
    } catch {
      setSignOutError(true)
    }
  }

  return (
    <div className="grid min-h-screen bg-paper text-ink lg:grid-cols-[250px_1fr]">
      <aside className="hidden border-r border-ink/10 bg-ivory px-5 py-7 lg:flex lg:flex-col">
        <Wordmark className="px-2" />
        <nav aria-label="Navegación del espacio de trabajo" className="mt-12 space-y-1">
          {navigation.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={restaurantId ? `${to}?restaurant=${encodeURIComponent(restaurantId)}` : to}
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
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-xs text-ink/50 sm:block">{user?.email}</span>
            <button type="button" onClick={() => void handleSignOut()} className="grid size-9 place-items-center rounded-full border border-ink/10 transition hover:bg-ink/5" aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>
        {signOutError && <p role="alert" className="border-b border-red-200 bg-red-50 px-5 py-3 text-sm text-red-800 sm:px-8">No pudimos cerrar sesión. Comprueba tu conexión e inténtalo nuevamente.</p>}
        <Outlet />
      </div>
    </div>
  )
}
