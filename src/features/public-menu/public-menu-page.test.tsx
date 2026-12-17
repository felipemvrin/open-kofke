import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PublicMenuPage } from './public-menu-page'
import { getPublishedRestaurant } from '@/features/menu-editor/menu-service'
import type { PublicRestaurant } from '@/features/menu-editor/menu-service'

vi.mock('@/features/menu-editor/menu-service', () => ({
  getPublishedRestaurant: vi.fn(),
}))

const restaurant = {
  id: 'restaurant-1',
  name: 'Oliva',
  menus: [{ id: 'menu-1', name: 'Carta principal', menu_categories: [] }],
} as unknown as PublicRestaurant

describe('PublicMenuPage', () => {
  beforeEach(() => {
    vi.mocked(getPublishedRestaurant).mockResolvedValue(restaurant)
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
  })
})
