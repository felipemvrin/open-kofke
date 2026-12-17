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

  const since = new Date()
  since.setUTCDate(since.getUTCDate() - 6)
  since.setUTCHours(0, 0, 0, 0)
  const { data, error } = await client
    .from('menu_events')
    .select('event_type, occurred_at, device_type')
    .eq('restaurant_id', restaurantId)
    .gte('occurred_at', since.toISOString())
  if (error) throw error

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(since)
    date.setUTCDate(since.getUTCDate() + index)
    return date.toISOString().slice(0, 10)
  })
  const daily = days.map((date) => ({
    date,
    views: data.filter((event) => event.event_type === 'menu_view' && event.occurred_at.startsWith(date)).length,
    scans: data.filter((event) => event.event_type === 'qr_scan' && event.occurred_at.startsWith(date)).length,
  }))
  const views = data.filter(({ event_type }) => event_type === 'menu_view').length
  const scans = data.filter(({ event_type }) => event_type === 'qr_scan').length
  const mobile = data.filter(({ device_type }) => device_type === 'mobile').length

  return {
    views,
    scans,
    uniqueDays: daily.filter((day) => day.views + day.scans > 0).length,
    mobileShare: data.length ? Math.round((mobile / data.length) * 100) : 0,
    daily,
  }
}
