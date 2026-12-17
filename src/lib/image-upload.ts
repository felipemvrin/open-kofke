const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
const maximumImageSize = 10 * 1024 * 1024

export function validateRestaurantImage(file: File) {
  if (!allowedImageTypes.has(file.type)) return 'Usa un archivo JPG, PNG, WebP o AVIF.'
  if (file.size > maximumImageSize) return 'La imagen supera el límite de 10 MB.'
  if (file.size === 0) return 'La imagen está vacía.'
  return null
}
