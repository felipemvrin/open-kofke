export const templateIds = [
  'maison-editorial', 'noir-gastronomique', 'minimal-atelier', 'italian-osteria',
  'japanese-contemporary', 'modern-bistro', 'organic-table', 'luxury-dining',
  'brutalist-food', 'classic-heritage',
] as const

export type TemplateId = (typeof templateIds)[number]
export type ColorMode = 'light' | 'dark'
export type FontName =
  | 'Cormorant Garamond' | 'Playfair Display' | 'DM Serif Display'
  | 'Libre Baskerville' | 'Lora' | 'Instrument Serif' | 'Inter'
  | 'DM Sans' | 'Manrope' | 'Montserrat' | 'Jost' | 'Roboto Slab'

export type MenuDesignSettings = {
  menu_id: string
  template_id: TemplateId
  color_mode: ColorMode
  title_font: FontName
  category_font: FontName
  item_font: FontName
  description_font: FontName
  price_font: FontName
  hero_image_url: string | null
  hero_storage_path: string | null
  hero_position: 'top' | 'center' | 'bottom' | 'left' | 'right'
  hero_height: 'short' | 'medium' | 'tall'
  hero_show_title: boolean
  hero_overlay: number
  hero_alignment: 'left' | 'center' | 'right'
  hero_subtitle: string | null
  content_alignment: 'left' | 'center' | 'right'
  spacing_scale: number
  border_radius: number
  accent_color: string
  created_at?: string
  updated_at?: string
}

export type TemplateDefinition = {
  id: TemplateId
  name: string
  description: string
  eyebrow: string
  className: string
  thumbnailClass: string
  defaults: Partial<MenuDesignSettings>
}
