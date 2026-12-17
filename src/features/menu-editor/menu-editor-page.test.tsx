import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getRestaurantWorkspace, publishRestaurant, type MenuEditorData } from './menu-service'
import { MenuEditorPage } from './menu-editor-page'

vi.mock('./menu-service', () => ({
  getRestaurantWorkspace: vi.fn(),
  publishRestaurant: vi.fn(),
}))
vi.mock('./qr-panel', () => ({ QrPanel: ({ published }: { published: boolean }) => <span>QR: {String(published)}</span> }))

afterEach(cleanup)

describe('menu publication', () => {
  it('unpublishes the selected empty menu while another menu remains published', async () => {
    const active = { id: 'menu-1', name: 'Almuerzo', is_published: true }
    const other = { id: 'menu-2', name: 'Cena', is_published: true }
    vi.mocked(getRestaurantWorkspace).mockResolvedValue({
      restaurant: { id: 'restaurant-1', slug: 'oliva', is_published: true },
      menu: active,
      menus: [active, other],
      categories: [],
      dietaryLabels: [],
    } as unknown as MenuEditorData)
    vi.mocked(publishRestaurant).mockResolvedValue()

    render(<MemoryRouter><MenuEditorPage /></MemoryRouter>)
    await userEvent.click(await screen.findByRole('button', { name: 'Despublicar' }))

    await waitFor(() => expect(publishRestaurant).toHaveBeenCalledWith('menu-1', false))
    expect(await screen.findByText('Borrador')).toBeInTheDocument()
    expect(screen.getByText('QR: true')).toBeInTheDocument()
  })

  it('offers to publish a draft menu even when the restaurant is already published', async () => {
    const active = { id: 'menu-1', name: 'Almuerzo', is_published: false }
    vi.mocked(getRestaurantWorkspace).mockResolvedValue({
      restaurant: { id: 'restaurant-1', slug: 'oliva', is_published: true },
      menu: active,
      menus: [active, { id: 'menu-2', name: 'Cena', is_published: true }],
      categories: [{ id: 'category-1', name: 'Entradas', is_visible: true, items: [{ id: 'item-1', name: 'Sopa', status: 'available', variants: [] }] }],
      dietaryLabels: [],
    } as unknown as MenuEditorData)
    vi.mocked(publishRestaurant).mockResolvedValue()

    render(<MemoryRouter><MenuEditorPage /></MemoryRouter>)
    await userEvent.click(await screen.findByRole('button', { name: 'Publicar carta' }))

    await waitFor(() => expect(publishRestaurant).toHaveBeenCalledWith('menu-1', true))
    expect(await screen.findByText('Carta publicada')).toBeInTheDocument()
  })
})
