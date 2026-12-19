import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { MenuPreview } from './menu-preview'
import { defaultDesign, templates } from './templates'

const data = {
  restaurantName: 'Casa Oliva',
  menuName: 'Cena de temporada',
  description: 'Cocina del valle.',
  subtitle: null,
  address: 'Santiago',
  categories: [{ id: 'category-1', name: 'Principales', description: null, items: [{ id: 'item-1', name: 'Pescado', description: 'Con hierbas.', price: 18000, is_featured: true, variants: [], labels: [], imageId: null, imageAlt: null }] }],
}

afterEach(cleanup)

describe('MenuPreview', () => {
  it.each(templates)('renders $name in light and dark editions', (template) => {
    const { container, rerender } = render(<MenuPreview data={data} settings={{ ...defaultDesign('menu-1'), template_id: template.id, color_mode: 'light' }} />)
    expect(container.querySelector(`.${template.className}`)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cena de temporada' })).toBeInTheDocument()

    rerender(<MenuPreview data={data} settings={{ ...defaultDesign('menu-1'), template_id: template.id, color_mode: 'dark' }} />)
    expect(container.querySelector('[data-color-mode="dark"]')).toBeInTheDocument()
  })
})
