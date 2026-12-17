import { getSupabaseClient } from '@/lib/supabase/client'

export type AnalyticsSummary = {
  views: number
  scans: number
  uniqueDays: number
  mobileShare: number
  daily: { date: string; views: number; scans: number }[]
}

export async function getRestaurantAnalytics(restaurantId: string): Promise<AnalyticsSummary> {
  const client = getSupabaseClient()
  if (!client) return { views: 0, scans: 0, uniqueDays: 0, mobileShare: 0, daily: [] }

  const { data, error } = await client.rpc('get_restaurant_analytics', {
    target_restaurant_id: restaurantId,
  })
  if (error) throw error

  const summary = data[0]
  if (!summary) return { views: 0, scans: 0, uniqueDays: 0, mobileShare: 0, daily: [] }

  return {
    views: summary.views,
    scans: summary.scans,
    uniqueDays: summary.unique_days,
    mobileShare: summary.mobile_share,
    daily: summary.daily,
  }
}
