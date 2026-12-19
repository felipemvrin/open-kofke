import { getSupabaseClient } from '@/lib/supabase/client'
import { defaultDesign } from '@/features/menu-design/templates'
import type { MenuDesignSettings } from '@/features/menu-design/types'

function clientOrThrow() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  return client
}

export async function getMenuDesign(menuId: string) {
  const { data, error } = await clientOrThrow()
    .from('menu_design_settings')
    .select('*')
    .eq('menu_id', menuId)
    .maybeSingle()
  if (error) throw error
  return data ? (data as MenuDesignSettings) : defaultDesign(menuId)
}

export async function saveMenuDesign(settings: MenuDesignSettings) {
  const { data, error } = await clientOrThrow()
    .from('menu_design_settings')
    .upsert(settings, { onConflict: 'menu_id' })
    .select('*')
    .single()
  if (error) throw error
  return data as MenuDesignSettings
}

export async function uploadHeroImage(restaurantId: string, menuId: string, file: File) {
  const client = clientOrThrow()
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) throw new Error('Formato de imagen no admitido.')
  if (file.size > 10 * 1024 * 1024) throw new Error('La imagen supera 10 MB.')
  const extension = file.type.split('/')[1].replace('jpeg', 'jpg')
  const path = `${restaurantId}/heroes/${menuId}-${Date.now()}.${extension}`
  const { error } = await client.storage.from('restaurant-media').upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw error
  return path
}

export async function removeHeroImage(path: string) {
  const { error } = await clientOrThrow().storage.from('restaurant-media').remove([path])
  if (error) throw error
}
