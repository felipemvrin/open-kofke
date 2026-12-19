import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defaultDesign } from './templates'
import { DesignStudioPage } from './design-studio-page'

const { createSignedUrl } = vi.hoisted(() => ({ createSignedUrl: vi.fn() }))

vi.mock('@/features/menu-editor/menu-service', () => ({
  getRestaurantWorkspace: vi.fn().mockResolvedValue({
    restaurant: { id: 'restaurant-1', organization_id: 'org-1', name: 'Oliva', slug: 'oliva', description: 'Cocina de estación.', contact_email: null, phone: null, address: 'Santiago', logo_path: null, cover_path: null, accent_color: '#737b4a', background_color: '#f7f2e7', is_published: true, created_at: '', updated_at: '', published_at: null },
    menus: [{ id: 'menu-1', restaurant_id: 'restaurant-1', name: 'Cena', slug: 'cena', description: null, position: 0, is_published: true, created_at: '', updated_at: '' }],
    menu: { id: 'menu-1', restaurant_id: 'restaurant-1', name: 'Cena', slug: 'cena', description: null, position: 0, is_published: true, created_at: '', updated_at: '' },
    categories: [],
    dietaryLabels: [],
  }),
}))

vi.mock('@/features/menu-design/design-service', () => ({
  getMenuDesign: vi.fn().mockImplementation(async (menuId: string) => defaultDesign(menuId)),
  removeHeroImage: vi.fn().mockResolvedValue(undefined),
  saveMenuDesign: vi.fn(),
  uploadHeroImage: vi.fn(),
}))

vi.mock('@/lib/supabase/client', () => ({
  getSupabaseClient: vi.fn(() => ({ storage: { from: () => ({ createSignedUrl }) } })),
}))

afterEach(cleanup)

describe('DesignStudioPage', () => {
  it('presents all ten editorial identities and the live preview', async () => {
    render(<MemoryRouter initialEntries={['/app/menus/design?restaurant=restaurant-1&menu=menu-1']}><DesignStudioPage /></MemoryRouter>)

    expect(await screen.findByText('Estudio de diseño')).toBeInTheDocument()
    for (const name of ['Maison Editorial', 'Noir Gastronomique', 'Minimal Atelier', 'Italian Osteria', 'Japanese Contemporary', 'Modern Bistro', 'Organic Table', 'Luxury Dining', 'Brutalist Food', 'Classic Heritage']) {
      expect(screen.getByText(name)).toBeInTheDocument()
    }
    expect(screen.getByText('Previsualización en tiempo real')).toBeInTheDocument()
  })

  it('resolves an uploaded hero again after undo', async () => {
    const user = userEvent.setup()
    const { getMenuDesign } = await import('@/features/menu-design/design-service')
    const design = { ...defaultDesign('menu-1'), hero_image_url: null, hero_storage_path: 'restaurant-1/heroes/menu-1.jpg' }
    vi.mocked(getMenuDesign).mockResolvedValueOnce(design)
    createSignedUrl.mockResolvedValue({ data: { signedUrl: 'https://storage.example/hero.jpg' } })

    render(<MemoryRouter initialEntries={['/app/menus/design?restaurant=restaurant-1&menu=menu-1']}><DesignStudioPage /></MemoryRouter>)

    await screen.findByText('Estudio de diseño')
    await user.click(screen.getByRole('button', { name: 'Dark Edition' }))
    await user.click(screen.getByRole('button', { name: 'Restaurar diseño anterior' }))

    expect(createSignedUrl).toHaveBeenLastCalledWith('restaurant-1/heroes/menu-1.jpg', 3600)
    await waitFor(() => expect(document.querySelector('.menu-preview-hero-image')).toHaveAttribute('src', 'https://storage.example/hero.jpg'))
  })
})
