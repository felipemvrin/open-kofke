import { render, screen, waitFor } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PublicMenuPage } from './public-menu-page'
import { getPublishedRestaurant } from '@/features/menu-editor/menu-service'
import { detectQrScan, recordPublicMenuEvent } from '@/features/public-menu/analytics'
import type { PublicRestaurant } from '@/features/menu-editor/menu-service'

vi.mock('@/features/menu-editor/menu-service', () => ({
  getPublishedRestaurant: vi.fn(),
}))

vi.mock('@/features/public-menu/analytics', () => ({
  detectQrScan: vi.fn(() => false),
  recordPublicMenuEvent: vi.fn(),
}))

const restaurant = {
  id: 'restaurant-1',
  name: 'Oliva',
  menus: [{ id: 'menu-1', name: 'Carta principal', menu_categories: [] }],
} as unknown as PublicRestaurant

describe('PublicMenuPage', () => {
  beforeEach(() => {
    vi.mocked(getPublishedRestaurant).mockResolvedValue(restaurant)
    vi.mocked(detectQrScan).mockReturnValue(false)
    vi.mocked(recordPublicMenuEvent).mockReset()
  })

  it('loads authenticated preview data when preview mode is requested', async () => {
    render(
      <MemoryRouter initialEntries={['/r/oliva?preview=true']}>
        <Routes>
          <Route path="/r/:restaurantSlug" element={<PublicMenuPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await waitFor(() => expect(getPublishedRestaurant).toHaveBeenCalledWith('oliva', true))
    expect(await screen.findByText('Vista previa')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Carta principal' })).toBeInTheDocument()
    expect(recordPublicMenuEvent).not.toHaveBeenCalled()
  })

  it('records one public event per navigation even in StrictMode', async () => {
    vi.mocked(detectQrScan).mockReturnValue(true)

    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/r/oliva?source=qr']}>
          <Routes>
            <Route path="/r/:restaurantSlug" element={<PublicMenuPage />} />
          </Routes>
        </MemoryRouter>
      </StrictMode>,
    )

    await waitFor(() => expect(recordPublicMenuEvent).toHaveBeenCalledTimes(1))
    expect(recordPublicMenuEvent).toHaveBeenCalledWith('oliva', 'menu-1', 'qr_scan')
  })
})
