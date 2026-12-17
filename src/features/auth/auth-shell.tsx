import { lazy, Suspense } from 'react'
import { Outlet } from 'react-router-dom'

const AuthProvider = lazy(() =>
  import('@/features/auth/auth-provider').then((module) => ({ default: module.AuthProvider })),
)

export function AuthShell() {
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-ivory"><span className="size-7 animate-spin rounded-full border-2 border-ink/15 border-t-olive" aria-label="Cargando acceso" /></main>}>
      <AuthProvider><Outlet /></AuthProvider>
    </Suspense>
  )
}
