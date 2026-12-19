import type { MenuEditorData, PublicMenuItem, PublicRestaurant } from '@/features/menu-editor/menu-service'

export type PreviewItem = {
  id: string
  name: string
  description: string | null
  price: number | null
  is_featured: boolean
  variants: { id: string; name: string; price: number }[]
  labels: string[]
  imageId: string | null
  imageAlt: string | null
}

export type PreviewCategory = { id: string; name: string; description: string | null; items: PreviewItem[] }
export type PreviewData = { restaurantName: string; menuName: string; description: string | null; subtitle: string | null; address: string | null; categories: PreviewCategory[] }

export function editorPreviewData(data: MenuEditorData): PreviewData {
  return {
    restaurantName: data.restaurant.name,
    menuName: data.menu.name,
    description: data.restaurant.description,
    subtitle: null,
    address: data.restaurant.address,
    categories: data.categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      items: category.items.filter((item) => item.status === 'available').map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        is_featured: item.is_featured,
        variants: item.variants,
        labels: data.dietaryLabels.filter((label) => item.dietaryLabelIds.includes(label.id)).map((label) => label.name),
        imageId: item.image?.id ?? null,
        imageAlt: item.image?.alt_text ?? null,
      })),
    })),
  }
}

export function publicPreviewData(restaurant: PublicRestaurant, menuIndex = 0): PreviewData {
  const menu = restaurant.menus[menuIndex]
  return {
    restaurantName: restaurant.name,
    menuName: menu.name,
    description: menu.description ?? restaurant.description,
    subtitle: null,
    address: restaurant.address,
    categories: menu.menu_categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      items: category.menu_items.map((item: PublicMenuItem) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        is_featured: item.is_featured,
        variants: item.product_variants,
        labels: item.menu_item_dietary_labels.map(({ dietary_labels }) => dietary_labels.name),
        imageId: item.product_images[0]?.id ?? null,
        imageAlt: item.product_images[0]?.alt_text ?? item.name,
      })),
    })),
  }
}
