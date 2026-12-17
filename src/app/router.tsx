import { createBrowserRouter } from 'react-router-dom'
import { NotFoundPage } from '@/app/not-found-page'
import { SignInPage } from '@/features/auth/sign-in-page'
import { ComingSoonPage } from '@/features/dashboard/coming-soon-page'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { LandingPage } from '@/features/landing/landing-page'
import { PublicMenuPage } from '@/features/public-menu/public-menu-page'
import { AppLayout } from '@/layouts/app-layout'
import { SiteLayout } from '@/layouts/site-layout'

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [{ path: '/', element: <LandingPage /> }],
  },
  { path: '/sign-in', element: <SignInPage /> },
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'restaurant', element: <ComingSoonPage /> },
      { path: 'menus', element: <ComingSoonPage /> },
      { path: 'settings', element: <ComingSoonPage /> },
    ],
  },
  { path: '/r/:restaurantSlug', element: <PublicMenuPage /> },
  { path: '*', element: <NotFoundPage /> },
])
