import type { MenuDesignSettings } from '@/features/menu-design/types'
import { imageExtension, validateRestaurantImage } from '@/lib/image-upload'
import { getSupabaseClient } from '@/lib/supabase/client'
import type { DietaryLabelRow, MenuCategoryRow, MenuItemRow, MenuRow, ProductImageRow, ProductVariantRow, RestaurantRow } from '@/types/database'

function clientOrThrow() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  return client
}

export type MenuEditorItem = MenuItemRow & { variants: ProductVariantRow[]; image: ProductImageRow | null; dietaryLabelIds: string[] }
export type PublicMenuItem = MenuItemRow & { product_variants: ProductVariantRow[]; product_images: ProductImageRow[]; menu_item_dietary_labels: { dietary_labels: DietaryLabelRow }[] }
export type PublicCategory = MenuCategoryRow & { menu_items: PublicMenuItem[] }
export type PublicMenu = MenuRow & { menu_categories: PublicCategory[]; menu_design_settings: MenuDesignSettings | null }
export type PublicRestaurant = RestaurantRow & { menus: PublicMenu[] }
export type MenuEditorData = { restaurant: RestaurantRow; menus: MenuRow[]; menu: MenuRow; categories: (MenuCategoryRow & { items: MenuEditorItem[] })[]; dietaryLabels: DietaryLabelRow[] }

export async function getRestaurantWorkspace(restaurantId?: string, menuId?: string): Promise<MenuEditorData | null> {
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

  const { data: menus, error: menusError } = await client
    .from('menus')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .order('position')
  if (menusError) throw menusError
  let menu = menus.find((candidate) => candidate.id === menuId) ?? menus[0]
  if (!menu) {
    menu = await createMenu(restaurant.id, 'Carta principal', 0)
    menus.push(menu)
  }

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
  const itemIds = items.map(({ id }) => id)
  const [{ data: variants, error: variantError }, { data: images, error: imageError }, { data: itemLabels, error: itemLabelError }] = itemIds.length
    ? await Promise.all([
        client.from('product_variants').select('*').in('menu_item_id', itemIds).order('position'),
        client.from('product_images').select('*').in('menu_item_id', itemIds).order('position'),
        client.from('menu_item_dietary_labels').select('*').in('menu_item_id', itemIds),
      ])
    : [{ data: [], error: null }, { data: [], error: null }, { data: [], error: null }]
  if (variantError || imageError || itemLabelError) throw variantError ?? imageError ?? itemLabelError

  return {
    restaurant,
    menus,
    menu,
    dietaryLabels: await getDietaryLabels(restaurant.id),
    categories: categories.map((category) => ({
      ...category,
      items: items.filter((item) => item.category_id === category.id).map((item) => ({
        ...item,
        variants: variants.filter((variant) => variant.menu_item_id === item.id),
        image: images.find((image) => image.menu_item_id === item.id) ?? null,
        dietaryLabelIds: itemLabels.filter((label) => label.menu_item_id === item.id).map((label) => label.dietary_label_id),
      })),
    })),
  }
}

export async function createMenu(restaurantId: string, name = 'Nueva carta', position = 0) {
  const baseSlug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'carta'
  const { data, error } = await clientOrThrow()
    .from('menus')
    .insert({ restaurant_id: restaurantId, name, slug: baseSlug, position })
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
  return { ...data, variants: [], image: null, dietaryLabelIds: [] }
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
    .select('*, menus!inner(*, menu_design_settings(*), menu_categories!inner(*, menu_items(*, product_variants(*), product_images(*), menu_item_dietary_labels(dietary_labels(*)))))')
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

export async function updateMenu(menuId: string, patch: Pick<MenuRow, 'name'> | { position: number } | { description: string | null }) {
  const { error } = await clientOrThrow().from('menus').update(patch).eq('id', menuId)
  if (error) throw error
}

export async function deleteMenu(menuId: string) {
  const { error } = await clientOrThrow().from('menus').delete().eq('id', menuId)
  if (error) throw error
}

export async function updateCategory(categoryId: string, patch: Pick<MenuCategoryRow, 'name'> | { description: string | null } | { name: string; description: string | null } | { position: number } | { is_visible: boolean }) {
  const { error } = await clientOrThrow().from('menu_categories').update(patch).eq('id', categoryId)
  if (error) throw error
}

export async function deleteCategory(categoryId: string) {
  const { error } = await clientOrThrow().from('menu_categories').delete().eq('id', categoryId)
  if (error) throw error
}

export async function updateMenuItem(itemId: string, patch: Partial<MenuItemRow>) {
  const { data, error } = await clientOrThrow().from('menu_items').update(patch).eq('id', itemId).select('*').single()
  if (error) throw error
  return data
}

export async function deleteMenuItem(itemId: string) {
  const { error } = await clientOrThrow().from('menu_items').delete().eq('id', itemId)
  if (error) throw error
}

export async function updateCategoryOrder(categories: { id: string; position: number }[]) {
  for (const category of categories) await updateCategory(category.id, { position: category.position })
}

export async function updateItemOrder(items: { id: string; position: number }[]) {
  for (const item of items) await updateMenuItem(item.id, { position: item.position })
}

export async function uploadProductImage(restaurantId: string, itemId: string, file: File) {
  const validationError = validateRestaurantImage(file)
  if (validationError) throw new Error(validationError)
  const client = clientOrThrow()
  const extension = imageExtension(file)
  const path = `${restaurantId}/items/${itemId}-${Date.now()}.${extension}`
  const { error: uploadError } = await client.storage.from('restaurant-media').upload(path, file, { contentType: file.type, upsert: false })
  if (uploadError) throw uploadError
  const { data, error } = await client.from('product_images').insert({ menu_item_id: itemId, storage_path: path, alt_text: file.name.replace(/\.[^.]+$/, '') }).select('*').single()
  if (error) {
    await client.storage.from('restaurant-media').remove([path])
    throw error
  }
  return data
}

export async function deleteProductImage(image: ProductImageRow) {
  const client = clientOrThrow()
  const { error } = await client.from('product_images').delete().eq('id', image.id)
  if (error) throw error
  const { error: storageError } = await client.storage.from('restaurant-media').remove([image.storage_path])
  if (storageError) throw storageError
}

export async function createVariant(itemId: string, name: string, price: number, position: number) {
  const { data, error } = await clientOrThrow().from('product_variants').insert({ menu_item_id: itemId, name, price, position }).select('*').single()
  if (error) throw error
  return data
}

export async function deleteVariant(variantId: string) {
  const { error } = await clientOrThrow().from('product_variants').delete().eq('id', variantId)
  if (error) throw error
}

export async function getDietaryLabels(restaurantId: string) {
  const { data, error } = await clientOrThrow().from('dietary_labels').select('*').eq('restaurant_id', restaurantId).order('name')
  if (error) throw error
  return data
}

export async function createDietaryLabel(restaurantId: string, name: string) {
  const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  const { data, error } = await clientOrThrow().from('dietary_labels').insert({ restaurant_id: restaurantId, name, slug }).select('*').single()
  if (error) throw error
  return data
}

export async function setItemDietaryLabel(itemId: string, labelId: string, enabled: boolean) {
  const client = clientOrThrow()
  const { error } = enabled
    ? await client.from('menu_item_dietary_labels').insert({ menu_item_id: itemId, dietary_label_id: labelId })
    : await client.from('menu_item_dietary_labels').delete().eq('menu_item_id', itemId).eq('dietary_label_id', labelId)
  if (error) throw error
}
