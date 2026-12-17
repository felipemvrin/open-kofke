import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { BillingPage } from './billing-page'

vi.mock('./billing-service', () => ({
  getBillingOverview: vi.fn().mockResolvedValue({
    current: { plan_id: 'starter', plan_name: 'Esencial', status: 'trialing', trial_ends_at: null, max_restaurants: 1, max_menus_per_restaurant: 1, max_items_per_restaurant: 40, analytics_retention_days: 7, restaurant_count: 1, menu_count: 1, item_count: 12 },
    plans: [{ id: 'starter', name: 'Esencial', description: 'Para comenzar.', max_restaurants: 1, max_menus_per_restaurant: 1, max_items_per_restaurant: 40, analytics_retention_days: 7, sort_position: 0, is_public: true }],
  }),
}))

describe('BillingPage', () => {
  it('shows current plan usage and limits', async () => {
    render(<MemoryRouter><BillingPage /></MemoryRouter>)
    expect(await screen.findByRole('heading', { name: 'Crece a tu ritmo.' })).toBeInTheDocument()
    expect(screen.getByText('12 / 40')).toBeInTheDocument()
    expect(screen.getByText('Prueba gratuita')).toBeInTheDocument()
  })
})
