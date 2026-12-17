import { getSupabaseClient } from '@/lib/supabase/client'
import type { MenuCategoryRow, MenuItemRow, MenuRow, RestaurantRow } from '@/types/database'

function clientOrThrow() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  return client
}

export type PublicCategory = MenuCategoryRow & { menu_items: MenuItemRow[] }
export type PublicRestaurant = RestaurantRow & { menus: (MenuRow & { menu_categories: PublicCategory[] })[] }
export type MenuEditorData = { restaurant: RestaurantRow; menu: MenuRow; categories: (MenuCategoryRow & { items: MenuItemRow[] })[] }

export async function getRestaurantWorkspace(restaurantId?: string): Promise<MenuEditorData | null> {
  const client = clientOrThrow()
  let restaurantQuery = client.from('restaurants').select('*')
  if (restaurantId) restaurantQuery = restaurantQuery.eq('id', restaurantId)
  const { data: restaurant, error: restaurantError } = await restaurantQuery
    .order('created_at')
    .order('id')
    .limit(1)
    .maybeSingle()
  if (restaurantError) throw restaurantError
  if (!restaurant) return null

  const { data: menu, error: menuError } = await client
    .from('menus')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .order('position')
    .limit(1)
    .maybeSingle()
  if (menuError) throw menuError
  if (!menu) return { restaurant, menu: await createMenu(restaurant.id), categories: [] }

  const { data: categories, error: categoryError } = await client
    .from('menu_categories')
    .select('*')
    .eq('menu_id', menu.id)
    .order('position')
  if (categoryError) throw categoryError

  const categoryIds = categories.map(({ id }) => id)
  const { data: items, error: itemError } = categoryIds.length
    ? await client.from('menu_items').select('*').in('category_id', categoryIds).order('position')
    : { data: [], error: null }
  if (itemError) throw itemError

  return {
    restaurant,
    menu,
    categories: categories.map((category) => ({ ...category, items: items.filter((item) => item.category_id === category.id) })),
  }
}

async function createMenu(restaurantId: string) {
  const { data, error } = await clientOrThrow()
    .from('menus')
    .insert({ restaurant_id: restaurantId, name: 'Carta principal', slug: 'carta-principal' })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function createCategory(menuId: string, name: string, position: number) {
  const { data, error } = await clientOrThrow()
    .from('menu_categories')
    .insert({ menu_id: menuId, name, position })
    .select('*')
    .single()
  if (error) throw error
  return { ...data, items: [] }
}

export async function createMenuItem(categoryId: string, name: string, description: string, price: number, position: number) {
  const { data, error } = await clientOrThrow()
    .from('menu_items')
    .insert({ category_id: categoryId, name, description: description || null, price, status: 'available', currency_code: 'CLP', position })
    .select('*')
    .single()
  if (error) throw error
  return data
}

export async function updateItemAvailability(itemId: string, status: MenuItemRow['status']) {
  const { error } = await clientOrThrow().from('menu_items').update({ status }).eq('id', itemId)
  if (error) throw error
}

export async function publishRestaurant(menuId: string, published: boolean) {
  const { error } = await clientOrThrow().rpc('publish_restaurant_menu', {
    target_menu_id: menuId,
    target_published: published,
  })
  if (error) throw error
}

export async function getPublishedRestaurant(slug: string, preview = false): Promise<PublicRestaurant | null> {
  const client = clientOrThrow()
  let restaurantQuery = client
    .from('restaurants')
    .select('*, menus!inner(*, menu_categories!inner(*, menu_items(*)))')
    .eq('slug', slug)
  if (!preview) {
    restaurantQuery = restaurantQuery
      .eq('is_published', true)
      .eq('menus.is_published', true)
      .eq('menus.menu_categories.is_visible', true)
      .eq('menus.menu_categories.menu_items.status', 'available')
  }
  const { data, error } = await restaurantQuery
    .order('position', { referencedTable: 'menus' })
    .order('position', { referencedTable: 'menus.menu_categories' })
    .order('position', { referencedTable: 'menus.menu_categories.menu_items' })
    .maybeSingle()
  if (error) throw error
  return data as PublicRestaurant | null
}
