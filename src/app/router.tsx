import { createBrowserRouter } from 'react-router-dom'
import { NotFoundPage } from '@/app/not-found-page'
import { AuthShell } from '@/features/auth/auth-shell'
import { ProtectedRoute } from '@/features/auth/protected-route'
import { SignInPage } from '@/features/auth/sign-in-page'
import { ComingSoonPage } from '@/features/dashboard/coming-soon-page'
import { LandingPage } from '@/features/landing/landing-page'
import { AppLayout } from '@/layouts/app-layout'
import { SiteLayout } from '@/layouts/site-layout'

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [{ path: '/', element: <LandingPage /> }],
  },
  {
    element: <AuthShell />,
    children: [
      { path: '/sign-in', element: <SignInPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: '/app',
            element: <AppLayout />,
            children: [
              { index: true, lazy: async () => ({ Component: (await import('@/features/dashboard/dashboard-page')).DashboardPage }) },
              { path: 'onboarding', lazy: async () => ({ Component: (await import('@/features/auth/onboarding-page')).OnboardingPage }) },
              { path: 'restaurant', lazy: async () => ({ Component: (await import('@/features/restaurant-settings/restaurant-settings-page')).RestaurantSettingsPage }) },
              { path: 'menus', lazy: async () => ({ Component: (await import('@/features/menu-editor/menu-editor-page')).MenuEditorPage }) },
              { path: 'menus/design', lazy: async () => ({ Component: (await import('@/features/menu-design/design-studio-page')).DesignStudioPage }) },
              { path: 'settings', element: <ComingSoonPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '/r/:restaurantSlug', lazy: async () => ({ Component: (await import('@/features/public-menu/public-menu-page')).PublicMenuPage }) },
  { path: '*', element: <NotFoundPage /> },
])
