import { getSupabaseClient } from '@/lib/supabase/client'
import type { OrganizationPlanRow, SubscriptionPlanRow } from '@/types/database'

export async function getBillingOverview(restaurantId?: string) {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')

  let restaurantQuery = client.from('restaurants').select('id, organization_id').order('created_at').order('id').limit(1)
  if (restaurantId) restaurantQuery = restaurantQuery.eq('id', restaurantId)
  const { data: restaurant, error: restaurantError } = await restaurantQuery.maybeSingle()
  if (restaurantError) throw restaurantError
  if (!restaurant) return null

  const [{ data: current, error: currentError }, { data: plans, error: plansError }] = await Promise.all([
    client.rpc('get_organization_plan', { target_organization_id: restaurant.organization_id }),
    client.from('subscription_plans').select('*').eq('is_public', true).order('sort_position'),
  ])
  if (currentError) throw currentError
  if (plansError) throw plansError

  return { current: current[0] as OrganizationPlanRow | undefined, plans: plans as SubscriptionPlanRow[] }
}
