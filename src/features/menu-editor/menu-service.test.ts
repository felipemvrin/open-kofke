import { describe, expect, it } from 'vitest'
import type { MenuEditorData } from './menu-service'

const workspace: MenuEditorData = {
  restaurant: {
    id: 'restaurant-1', organization_id: 'org-1', name: 'Oliva', slug: 'oliva', description: null,
    contact_email: null, phone: null, address: null, logo_path: null, cover_path: null,
    accent_color: '#737b4a', background_color: '#f7f2e7', is_published: false, created_at: '', updated_at: '', published_at: null,
  },
  menus: [{ id: 'menu-1', restaurant_id: 'restaurant-1', name: 'Carta principal', slug: 'carta-principal', description: null, position: 0, is_published: false, created_at: '', updated_at: '' }],
  menu: { id: 'menu-1', restaurant_id: 'restaurant-1', name: 'Carta principal', slug: 'carta-principal', description: null, position: 0, is_published: false, created_at: '', updated_at: '' },
  categories: [{ id: 'category-1', menu_id: 'menu-1', name: 'Entradas', description: null, position: 0, is_visible: true, created_at: '', updated_at: '', items: [] }],
  dietaryLabels: [],
}

describe('menu workspace contract', () => {
  it('keeps categories attached to their menu and items', () => {
    expect(workspace.categories[0].menu_id).toBe(workspace.menu.id)
    expect(workspace.menu.restaurant_id).toBe(workspace.restaurant.id)
  })
})
