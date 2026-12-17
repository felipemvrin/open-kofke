import { describe, expect, it } from 'vitest'
import { imageExtension, validateRestaurantImage } from './image-upload'

describe('validateRestaurantImage', () => {
  it('accepts supported images below 10 MB', () => {
    expect(validateRestaurantImage(new File(['image'], 'dish.webp', { type: 'image/webp' }))).toBeNull()
  })

  it('rejects unsupported or oversized files', () => {
    expect(validateRestaurantImage(new File(['text'], 'dish.txt', { type: 'text/plain' }))).toMatch(/JPG/)
    expect(validateRestaurantImage(new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'dish.jpg', { type: 'image/jpeg' }))).toMatch(/10 MB/)
  })
})

describe('imageExtension', () => {
  it('derives the extension from the validated MIME type', () => {
    expect(imageExtension(new File(['x'], 'dish.php', { type: 'image/png' }))).toBe('png')
  })
})
