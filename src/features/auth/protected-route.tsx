import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/use-auth'

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-ivory" aria-busy="true">
        <div className="text-center">
          <span className="mx-auto block size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" />
          <p className="mt-4 text-sm text-ink/50">Preparando tu espacio…</p>
        </div>
      </main>
    )
  }

  if (!user) return <Navigate to="/sign-in" replace state={{ from: `${location.pathname}${location.search}${location.hash}` }} />

  return <Outlet />
}
