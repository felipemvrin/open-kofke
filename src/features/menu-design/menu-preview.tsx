import type { CSSProperties } from 'react'
import type { MenuEditorData } from '@/features/menu-editor/menu-service'
import { editorPreviewData, type PreviewData } from '@/features/menu-design/preview-data'
import { resolveTemplate } from '@/features/menu-design/templates'
import type { MenuDesignSettings } from '@/features/menu-design/types'

const currency = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

type MenuPreviewProps = {
  data: PreviewData
  settings: MenuDesignSettings
  heroImageUrl?: string | null
  className?: string
  compact?: boolean
  imageUrls?: Record<string, string>
  showSampleContent?: boolean
}

export function MenuPreview({ data, settings, heroImageUrl, imageUrls = {}, className = '', compact = false, showSampleContent = false }: MenuPreviewProps) {
  const template = resolveTemplate(settings.template_id)
  const style = {
    '--menu-bg': settings.color_mode === 'dark' ? '#151713' : '#f8f5ed',
    '--menu-fg': settings.color_mode === 'dark' ? '#f5f1e8' : '#23251f',
    '--menu-muted': settings.color_mode === 'dark' ? 'rgba(245,241,232,.62)' : 'rgba(35,37,31,.58)',
    '--menu-accent': settings.accent_color,
    '--menu-title-font': `'${settings.title_font}'`,
    '--menu-category-font': `'${settings.category_font}'`,
    '--menu-item-font': `'${settings.item_font}'`,
    '--menu-description-font': `'${settings.description_font}'`,
    '--menu-price-font': `'${settings.price_font}'`,
    '--menu-space': `${settings.spacing_scale / 100}`,
    '--menu-radius': `${settings.border_radius}px`,
  } as CSSProperties
  const image = heroImageUrl ?? settings.hero_image_url
  const itemCount = data.categories.reduce((count, category) => count + category.items.length, 0)
  const displayCategories = itemCount || !showSampleContent ? data.categories : [
    { id: 'sample-1', name: 'Para comenzar', description: 'Sabores frescos y estacionales.', items: [
      { id: 'sample-item-1', name: 'Betarraga asada', description: 'Labneh, nuez, miel y hierbas.', price: 12500, is_featured: true, variants: [], labels: [], imageId: null, imageAlt: null },
      { id: 'sample-item-2', name: 'Burrata del valle', description: 'Tomates maduros, albahaca y aceite de oliva.', price: 13900, is_featured: false, variants: [], labels: [], imageId: null, imageAlt: null },
    ] },
    { id: 'sample-2', name: 'Desde la cocina', description: 'Ingredientes del día, cocinados con tiempo.', items: [
      { id: 'sample-item-3', name: 'Pescado de mercado', description: 'Hinojo, limón y caldo de hierbas.', price: 18900, is_featured: false, variants: [{ id: 'sample-v1', name: 'Media porción', price: 10900 }], labels: ['Sin gluten'], imageId: null, imageAlt: null },
    ] },
  ]

  return (
    <article className={`menu-preview ${template.className} ${compact ? 'menu-preview-compact' : ''} ${className}`} style={style} data-color-mode={settings.color_mode}>
      <header className="menu-preview-hero" style={{ minHeight: settings.hero_height === 'short' ? '13rem' : settings.hero_height === 'medium' ? '22rem' : '32rem', textAlign: settings.hero_alignment }}>
        {image && <img src={image} alt="" className="menu-preview-hero-image" style={{ objectPosition: settings.hero_position }} />}
        <div className="menu-preview-hero-overlay" style={{ opacity: settings.hero_overlay / 100 }} />
        <div className="menu-preview-brand"><span>{data.restaurantName}</span><span>Est. 2026</span></div>
        {settings.hero_show_title && <div className={`menu-preview-hero-copy align-${settings.hero_alignment}`}>
          <p className="menu-preview-eyebrow">{template.eyebrow}</p>
          <h1>{data.menuName}</h1>
          <p>{settings.hero_subtitle || data.description}</p>
        </div>}
      </header>
      <div className="menu-preview-body" style={{ textAlign: settings.content_alignment }}>
        <nav aria-label="Categorías" className="menu-preview-nav">{displayCategories.map((category) => <a key={category.id} href={`#preview-${category.id}`}>{category.name}</a>)}</nav>
        <div className="menu-preview-categories">
          {displayCategories.map((category, index) => <section id={`preview-${category.id}`} key={category.id} className="menu-preview-category">
            <div className="menu-preview-category-title"><span className="menu-preview-category-index">0{index + 1}</span><div><h2>{category.name}</h2>{category.description && <p>{category.description}</p>}</div></div>
            <div className="menu-preview-items">{category.items.map((item) => <div className="menu-preview-item" key={item.id}>
              <div className="menu-preview-item-heading"><h3>{item.name}{item.is_featured && <span aria-label="Plato destacado"> ✦</span>}</h3><strong>{currency.format(item.price ?? 0)}</strong></div>
              {item.description && <p className="menu-preview-description">{item.description}</p>}
              {item.imageId && imageUrls[item.imageId] && <img className="menu-preview-item-image" src={imageUrls[item.imageId]} alt={item.imageAlt ?? item.name} loading="lazy" />}
              {item.labels.length > 0 && <div className="menu-preview-labels">{item.labels.map((label) => <span key={label}>{label}</span>)}</div>}
              {item.variants.length > 0 && <div className="menu-preview-variants">{item.variants.map((variant) => <p key={variant.id}><span>{variant.name}</span><span>{currency.format(variant.price)}</span></p>)}</div>}
            </div>)}</div>
          </section>)}
        </div>
        <footer className="menu-preview-footer"><span>{data.restaurantName}</span><span>{data.address ?? 'Carta digital de temporada'}</span><span>OPEN KOFKE</span></footer>
      </div>
    </article>
  )
}

export function MenuEditorPreview({ data, ...props }: Omit<MenuPreviewProps, 'data'> & { data: MenuEditorData }) {
  return <MenuPreview data={editorPreviewData(data)} showSampleContent {...props} />
}
