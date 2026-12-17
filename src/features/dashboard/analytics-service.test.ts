import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getRestaurantAnalytics, type AnalyticsSummary } from './analytics-service'
import { getSupabaseClient } from '@/lib/supabase/client'

vi.mock('@/lib/supabase/client', () => ({ getSupabaseClient: vi.fn() }))

const summary: AnalyticsSummary = {
  views: 12,
  scans: 4,
  uniqueDays: 5,
  mobileShare: 75,
  daily: [{ date: '2026-12-17', views: 3, scans: 1 }],
}

describe('getRestaurantAnalytics', () => {
  beforeEach(() => {
    vi.mocked(getSupabaseClient).mockReset()
  })

  it('maps the database aggregate to the dashboard summary', async () => {
    const rpc = vi.fn().mockResolvedValue({
      data: [{
        views: 12,
        scans: 4,
        unique_days: 5,
        mobile_share: 75,
        daily: summary.daily,
      }],
      error: null,
    })
    vi.mocked(getSupabaseClient).mockReturnValue({ rpc } as unknown as ReturnType<typeof getSupabaseClient>)

    await expect(getRestaurantAnalytics('restaurant-1')).resolves.toEqual(summary)
    expect(rpc).toHaveBeenCalledWith('get_restaurant_analytics', {
      target_restaurant_id: 'restaurant-1',
    })
  })

  it('returns an empty summary when Supabase is not configured', async () => {
    vi.mocked(getSupabaseClient).mockReturnValue(null)

    await expect(getRestaurantAnalytics('restaurant-1')).resolves.toEqual({
      views: 0,
      scans: 0,
      uniqueDays: 0,
      mobileShare: 0,
      daily: [],
    })
  })
})
