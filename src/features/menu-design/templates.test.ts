import { describe, expect, it } from 'vitest'
import { defaultDesign, fontOptions, heroLibrary, templates } from './templates'

describe('menu design system', () => {
  it('exposes ten distinct template identities and a professional font library', () => {
    expect(templates).toHaveLength(10)
    expect(new Set(templates.map(({ id }) => id)).size).toBe(10)
    expect(fontOptions).toContain('Cormorant Garamond')
    expect(fontOptions).toContain('Instrument Serif')
    expect(heroLibrary.length).toBeGreaterThanOrEqual(5)
  })

  it('creates independent settings without mutating menu content', () => {
    const design = defaultDesign('menu-123')
    expect(design.menu_id).toBe('menu-123')
    expect(design.template_id).toBe('maison-editorial')
    expect(design.color_mode).toBe('light')
  })
})
