import { getSupabaseClient } from '@/lib/supabase/client'

type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown'

function deviceType(): DeviceType {
  if (window.matchMedia('(max-width: 767px)').matches) return 'mobile'
  if (window.matchMedia('(max-width: 1024px)').matches) return 'tablet'
  if (window.innerWidth > 0) return 'desktop'
  return 'unknown'
}

export async function recordPublicMenuEvent(
  restaurantSlug: string,
  menuId: string | null,
  eventType: 'menu_view' | 'qr_scan',
) {
  const client = getSupabaseClient()
  if (!client) return

  let referrerHost: string | null = null
  try {
    referrerHost = document.referrer ? new URL(document.referrer).hostname : null
  } catch {
    referrerHost = null
  }

  await client.rpc('record_public_menu_event', {
    target_restaurant_slug: restaurantSlug,
    target_menu_id: menuId,
    target_event_type: eventType,
    target_device_type: deviceType(),
    target_referrer_host: referrerHost,
  })
}

export function detectQrScan(): boolean {
  const params = new URLSearchParams(window.location.search)
  return params.get('utm_source') === 'qr' || params.get('source') === 'qr'
}
