import type { MenuDesignSettings, TemplateDefinition } from '@/features/menu-design/types'

export const templates: TemplateDefinition[] = [
  { id: 'maison-editorial', name: 'Maison Editorial', eyebrow: 'Revista francesa', description: 'Columnas elegantes, ritmo editorial y espacio para la fotografía.', className: 'template-maison', thumbnailClass: 'thumb-maison', defaults: { title_font: 'Cormorant Garamond', category_font: 'Playfair Display', item_font: 'DM Sans', accent_color: '#8d3f31', spacing_scale: 110 } },
  { id: 'noir-gastronomique', name: 'Noir Gastronomique', eyebrow: 'Alta gastronomía', description: 'Contraste dramático, líneas finas y fotografía nocturna.', className: 'template-noir', thumbnailClass: 'thumb-noir', defaults: { color_mode: 'dark', title_font: 'Playfair Display', category_font: 'Cormorant Garamond', item_font: 'Jost', accent_color: '#c6a76a', hero_overlay: 52, border_radius: 0 } },
  { id: 'minimal-atelier', name: 'Minimal Atelier', eyebrow: 'Precisión suiza', description: 'Retícula limpia, tipografía funcional y precios muy claros.', className: 'template-minimal', thumbnailClass: 'thumb-minimal', defaults: { title_font: 'DM Sans', category_font: 'Inter', item_font: 'Inter', description_font: 'Inter', price_font: 'Inter', accent_color: '#252525', spacing_scale: 85, border_radius: 0 } },
  { id: 'italian-osteria', name: 'Italian Osteria', eyebrow: 'Calidez italiana', description: 'Color terracota, serifas generosas y composición convivivial.', className: 'template-osteria', thumbnailClass: 'thumb-osteria', defaults: { title_font: 'DM Serif Display', category_font: 'DM Serif Display', item_font: 'Lora', accent_color: '#a44b32', spacing_scale: 105, border_radius: 24 } },
  { id: 'japanese-contemporary', name: 'Japanese Contemporary', eyebrow: 'Equilibrio japonés', description: 'Pausa visual, asimetría medida y detalles naturales.', className: 'template-japanese', thumbnailClass: 'thumb-japanese', defaults: { title_font: 'Instrument Serif', category_font: 'Jost', item_font: 'Lora', accent_color: '#7c2d2d', hero_alignment: 'left', spacing_scale: 120, border_radius: 0 } },
  { id: 'modern-bistro', name: 'Modern Bistro', eyebrow: 'Bistró contemporáneo', description: 'Tipografía fresca, bloques de color y lectura rápida.', className: 'template-bistro', thumbnailClass: 'thumb-bistro', defaults: { title_font: 'Montserrat', category_font: 'DM Sans', item_font: 'DM Sans', accent_color: '#d35f42', spacing_scale: 95, border_radius: 16 } },
  { id: 'organic-table', name: 'Organic Table', eyebrow: 'Cocina de origen', description: 'Paleta botánica, fotografía táctil y tono artesanal.', className: 'template-organic', thumbnailClass: 'thumb-organic', defaults: { title_font: 'Lora', category_font: 'Libre Baskerville', item_font: 'Lora', accent_color: '#65704a', hero_overlay: 18, spacing_scale: 115, border_radius: 28 } },
  { id: 'luxury-dining', name: 'Luxury Dining', eyebrow: 'Experiencia de lujo', description: 'Jerarquía amplia, detalles dorados y composición contenida.', className: 'template-luxury', thumbnailClass: 'thumb-luxury', defaults: { title_font: 'Playfair Display', category_font: 'Cormorant Garamond', item_font: 'Libre Baskerville', accent_color: '#b39152', spacing_scale: 125, border_radius: 2 } },
  { id: 'brutalist-food', name: 'Brutalist Food', eyebrow: 'Tipografía radical', description: 'Escala gráfica, bordes contundentes y energía editorial.', className: 'template-brutalist', thumbnailClass: 'thumb-brutalist', defaults: { title_font: 'Montserrat', category_font: 'Montserrat', item_font: 'DM Sans', price_font: 'Montserrat', accent_color: '#e64b2f', spacing_scale: 80, border_radius: 0, hero_overlay: 8 } },
  { id: 'classic-heritage', name: 'Classic Heritage', eyebrow: 'Europa clásica', description: 'Ornamento discreto, serifas tradicionales y hospitalidad.', className: 'template-heritage', thumbnailClass: 'thumb-heritage', defaults: { title_font: 'Libre Baskerville', category_font: 'Cormorant Garamond', item_font: 'Libre Baskerville', accent_color: '#153f32', spacing_scale: 110, border_radius: 4 } },
]

export const heroLibrary = [
  { name: 'Mesa editorial', url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=82' },
  { name: 'Plato de temporada', url: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1600&q=82' },
  { name: 'Cena contemporánea', url: 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1600&q=82' },
  { name: 'Ambiente cálido', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=82' },
  { name: 'Café artesanal', url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1600&q=82' },
  { name: 'Ingredientes naturales', url: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?auto=format&fit=crop&w=1600&q=82' },
]

export const fontOptions = ['Cormorant Garamond', 'Playfair Display', 'DM Serif Display', 'Libre Baskerville', 'Lora', 'Instrument Serif', 'Inter', 'DM Sans', 'Manrope', 'Montserrat', 'Jost', 'Roboto Slab'] as const

export function defaultDesign(menuId: string): MenuDesignSettings {
  return {
    menu_id: menuId,
    template_id: 'maison-editorial',
    color_mode: 'light',
    title_font: 'Cormorant Garamond',
    category_font: 'Playfair Display',
    item_font: 'DM Sans',
    description_font: 'DM Sans',
    price_font: 'DM Sans',
    hero_image_url: heroLibrary[0].url,
    hero_storage_path: null,
    hero_position: 'center',
    hero_height: 'tall',
    hero_show_title: true,
    hero_overlay: 35,
    hero_alignment: 'center',
    hero_subtitle: 'Una experiencia de temporada, servida con intención.',
    content_alignment: 'left',
    spacing_scale: 100,
    border_radius: 12,
    accent_color: '#8d3f31',
  }
}

export function resolveTemplate(id: MenuDesignSettings['template_id']) {
  return templates.find((template) => template.id === id) ?? templates[0]
}
