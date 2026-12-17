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

type RestaurantRow = {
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
  is_published: boolean
  created_at: string
  updated_at: string
  published_at: string | null
}

export type Database = {
  public: {
    Tables: {
      profiles: { Row: ProfileRow; Insert: Partial<ProfileRow> & Pick<ProfileRow, 'id'>; Update: Partial<ProfileRow>; Relationships: [] }
      organizations: { Row: OrganizationRow; Insert: Partial<OrganizationRow> & Pick<OrganizationRow, 'name' | 'slug'>; Update: Partial<OrganizationRow>; Relationships: [] }
      restaurants: { Row: RestaurantRow; Insert: Partial<RestaurantRow> & Pick<RestaurantRow, 'organization_id' | 'name' | 'slug'>; Update: Partial<RestaurantRow>; Relationships: [] }
    }
    Views: Record<string, never>
    Functions: {
      create_restaurant_with_owner: {
        Args: { target_restaurant_name: string; target_restaurant_slug: string }
        Returns: string
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
