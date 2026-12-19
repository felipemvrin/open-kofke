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

  it('does not show editor sample dishes in an empty public menu', () => {
    render(<MenuPreview data={{ ...data, categories: [{ id: 'category-empty', name: 'Principales', description: null, items: [] }] }} settings={defaultDesign('menu-1')} />)

    expect(screen.getByRole('heading', { name: 'Principales' })).toBeInTheDocument()
    expect(screen.queryByText('Betarraga asada')).not.toBeInTheDocument()
    expect(screen.queryByText('Pescado de mercado')).not.toBeInTheDocument()
  })

  it('shows sample dishes when the editor preview has no menu items', () => {
    render(<MenuPreview data={{ ...data, categories: [] }} settings={defaultDesign('menu-1')} showSampleContent />)

    expect(screen.getByText('Betarraga asada')).toBeInTheDocument()
  })
})
