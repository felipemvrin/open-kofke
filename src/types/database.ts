export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

type ProfileRow = {
  id: string
  display_name: string | null
  avatar_url: string | null
  locale: string
  created_at: string
  updated_at: string
}

type OrganizationRow = {
  id: string
  name: string
  slug: string
  created_at: string
  updated_at: string
}

export type RestaurantRow = {
  id: string
  organization_id: string
  name: string
  slug: string
  description: string | null
  contact_email: string | null
  phone: string | null
  address: string | null
  logo_path: string | null
  cover_path: string | null
  accent_color: string
  background_color: string
  is_published: boolean
  created_at: string
  updated_at: string
  published_at: string | null
}

export type MenuRow = {
  id: string
  restaurant_id: string
  name: string
  slug: string
  description: string | null
  position: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export type MenuCategoryRow = {
  id: string
  menu_id: string
  name: string
  description: string | null
  position: number
  is_visible: boolean
  created_at: string
  updated_at: string
}

export type MenuItemRow = {
  id: string
  category_id: string
  name: string
  description: string | null
  status: 'draft' | 'available' | 'unavailable'
  price: number | null
  currency_code: string
  position: number
  is_featured: boolean
  created_at: string
  updated_at: string
}

export type ProductVariantRow = {
  id: string
  menu_item_id: string
  name: string
  price: number
  position: number
  created_at: string
  updated_at: string
}

export type ProductImageRow = {
  id: string
  menu_item_id: string
  storage_path: string
  alt_text: string | null
  position: number
  created_at: string
}

export type DietaryLabelRow = {
  id: string
  restaurant_id: string
  name: string
  slug: string
}

export type SubscriptionPlanRow = {
  id: string
  name: string
  description: string | null
  max_restaurants: number
  max_menus_per_restaurant: number
  max_items_per_restaurant: number
  analytics_retention_days: number
  sort_position: number
  is_public: boolean
}

export type OrganizationPlanRow = {
  plan_id: string
  plan_name: string
  status: 'trialing' | 'active' | 'past_due' | 'canceled'
  trial_ends_at: string | null
  max_restaurants: number
  max_menus_per_restaurant: number
  max_items_per_restaurant: number
  analytics_retention_days: number
  restaurant_count: number
  menu_count: number
  item_count: number
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: ProfileRow; Insert: Partial<ProfileRow> & Pick<ProfileRow, 'id'>; Update: Partial<ProfileRow>; Relationships: [] }
      organizations: { Row: OrganizationRow; Insert: Partial<OrganizationRow> & Pick<OrganizationRow, 'name' | 'slug'>; Update: Partial<OrganizationRow>; Relationships: [] }
      restaurants: { Row: RestaurantRow; Insert: Partial<RestaurantRow> & Pick<RestaurantRow, 'organization_id' | 'name' | 'slug'>; Update: Partial<RestaurantRow>; Relationships: [] }
      menus: { Row: MenuRow; Insert: Partial<MenuRow> & Pick<MenuRow, 'restaurant_id' | 'name' | 'slug'>; Update: Partial<MenuRow>; Relationships: [] }
      menu_categories: { Row: MenuCategoryRow; Insert: Partial<MenuCategoryRow> & Pick<MenuCategoryRow, 'menu_id' | 'name'>; Update: Partial<MenuCategoryRow>; Relationships: [] }
      menu_items: { Row: MenuItemRow; Insert: Partial<MenuItemRow> & Pick<MenuItemRow, 'category_id' | 'name'>; Update: Partial<MenuItemRow>; Relationships: [] }
      product_variants: { Row: ProductVariantRow; Insert: Partial<ProductVariantRow> & Pick<ProductVariantRow, 'menu_item_id' | 'name' | 'price'>; Update: Partial<ProductVariantRow>; Relationships: [] }
      product_images: { Row: ProductImageRow; Insert: Partial<ProductImageRow> & Pick<ProductImageRow, 'menu_item_id' | 'storage_path'>; Update: Partial<ProductImageRow>; Relationships: [] }
      dietary_labels: { Row: DietaryLabelRow; Insert: Partial<DietaryLabelRow> & Pick<DietaryLabelRow, 'restaurant_id' | 'name' | 'slug'>; Update: Partial<DietaryLabelRow>; Relationships: [] }
      menu_item_dietary_labels: { Row: { menu_item_id: string; dietary_label_id: string }; Insert: { menu_item_id: string; dietary_label_id: string }; Update: never; Relationships: [] }
      menu_events: { Row: { id: string; restaurant_id: string; menu_id: string | null; event_type: 'menu_view' | 'qr_scan'; occurred_at: string; device_type: 'mobile' | 'tablet' | 'desktop' | 'unknown' }; Insert: never; Update: never; Relationships: [] }
      subscription_plans: { Row: SubscriptionPlanRow; Insert: never; Update: never; Relationships: [] }
      organization_subscriptions: { Row: { id: string; organization_id: string; plan_id: string; status: 'trialing' | 'active' | 'past_due' | 'canceled'; trial_ends_at: string | null; current_period_ends_at: string | null; provider: string | null; provider_customer_id: string | null; provider_subscription_id: string | null; cancel_at_period_end: boolean; created_at: string; updated_at: string }; Insert: never; Update: never; Relationships: [] }
    }
    Views: Record<string, never>
    Functions: {
      create_restaurant_with_owner: {
        Args: { target_restaurant_name: string; target_restaurant_slug: string }
        Returns: string
      }
      publish_restaurant_menu: {
        Args: { target_menu_id: string; target_published: boolean }
        Returns: undefined
      }
      record_public_menu_event: {
        Args: { target_restaurant_slug: string; target_menu_id: string | null; target_event_type: 'menu_view' | 'qr_scan'; target_device_type: 'mobile' | 'tablet' | 'desktop' | 'unknown' }
        Returns: undefined
      }
      get_restaurant_analytics: {
        Args: { target_restaurant_id: string }
        Returns: { views: number; scans: number; unique_days: number; mobile_share: number; daily: { date: string; views: number; scans: number }[] }[]
      }
      get_organization_plan: { Args: { target_organization_id: string }; Returns: OrganizationPlanRow[] }
      create_menu_with_plan_check: { Args: { target_restaurant_id: string; target_name: string; target_slug: string }; Returns: string }
      ensure_starter_subscription: { Args: { target_organization_id: string }; Returns: undefined }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
