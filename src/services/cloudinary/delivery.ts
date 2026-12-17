/**
 * Cloudinary Delivery URL Builders
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
const BASE_VIDEO = `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`
const BASE_IMAGE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload`

if (!CLOUD_NAME) {
  console.warn('VITE_CLOUDINARY_CLOUD_NAME not set')
}

/**
 * Get optimized audio delivery URL
 * Uses f_auto for format selection, q_auto:low for quality, br_128k for bitrate cap
 */
export function getAudioUrl(publicId: string): string {
  return `${BASE_VIDEO}/f_auto,q_auto:low,br_128k/${publicId}`
}

/**
 * Get audio URL with custom transformations
 */
export function getAudioUrlWithTransforms(publicId: string, transforms: string): string {
  return `${BASE_VIDEO}/${transforms}/${publicId}`
}

/**
 * Get fallback audio URL (force MP3)
 */
export function getAudioUrlMp3(publicId: string): string {
  return `${BASE_VIDEO}/f_mp3,q_auto:low,br_128k/${publicId}`
}

/**
 * Get image delivery URL with transformations
 */
export function getImageUrl(
  publicId: string,
  options: {
    width?: number
    height?: number
    crop?: 'fill' | 'scale' | 'fit' | 'thumb' | 'limit' | 'pad'
    gravity?: 'face' | 'center' | 'auto' | 'north' | 'south' | 'east' | 'west'
    quality?: 'auto' | 'auto:low' | 'auto:good' | 'auto:best' | 'auto:eco'
    format?: 'auto' | 'webp' | 'avif' | 'jpg' | 'png'
    radius?: number | 'max'
    effect?: string
  } = {}
): string {
  const {
    width,
    height,
    crop = 'scale',
    gravity = 'auto',
    quality = 'auto',
    format = 'auto',
    radius,
    effect,
  } = options

  const transforms: string[] = [`f_${format}`, `q_${quality}`]

  if (width) transforms.push(`w_${width}`)
  if (height) transforms.push(`h_${height}`)
  if (crop !== 'scale') transforms.push(`c_${crop}`)
  if (gravity !== 'auto') transforms.push(`g_${gravity}`)
  if (radius !== undefined) transforms.push(`r_${radius}`)
  if (effect) transforms.push(`e_${effect}`)

  return `${BASE_IMAGE}/${transforms.join(',')}/${publicId}`
}

/**
 * Get responsive image URLs for different sizes
 */
export function getResponsiveImageUrls(publicId: string): {
  thumbnail: string
  small: string
  medium: string
  large: string
  hero: string
} {
  return {
    thumbnail: getImageUrl(publicId, { width: 100, height: 100, crop: 'fill' }),
    small: getImageUrl(publicId, { width: 300, height: 300, crop: 'fill' }),
    medium: getImageUrl(publicId, { width: 600, height: 600, crop: 'limit' }),
    large: getImageUrl(publicId, { width: 1200, height: 1200, crop: 'limit' }),
    hero: getImageUrl(publicId, { width: 1920, height: 1080, crop: 'fill', gravity: 'center' }),
  }
}

// Preset helpers for common use cases
export const ImagePresets = {
  // Album artwork
  albumThumbnail: (publicId: string) => getImageUrl(publicId, { width: 100, height: 100, crop: 'fill' }),
  albumCard: (publicId: string) => getImageUrl(publicId, { width: 300, height: 300, crop: 'fill' }),
  albumHero: (publicId: string) => getImageUrl(publicId, { width: 600, height: 600, crop: 'limit' }),

  // Artist
  artistProfile: (publicId: string) => getImageUrl(publicId, { width: 200, height: 200, crop: 'fill', gravity: 'face' }),
  artistBanner: (publicId: string) => getImageUrl(publicId, { width: 1200, height: 400, crop: 'fill', gravity: 'center' }),

  // Playlist
  playlistCard: (publicId: string) => getImageUrl(publicId, { width: 300, height: 300, crop: 'fill' }),
  playlistHero: (publicId: string) => getImageUrl(publicId, { width: 600, height: 600, crop: 'limit' }),

  // Avatar
  avatarSmall: (publicId: string) => getImageUrl(publicId, { width: 40, height: 40, crop: 'fill', gravity: 'face' }),
  avatarMedium: (publicId: string) => getImageUrl(publicId, { width: 100, height: 100, crop: 'fill', gravity: 'face' }),
  avatarLarge: (publicId: string) => getImageUrl(publicId, { width: 200, height: 200, crop: 'fill', gravity: 'face' }),

  // Blur placeholder (LQIP)
  blurPlaceholder: (publicId: string) => getImageUrl(publicId, { width: 20, quality: 'auto:low', format: 'webp' }),
}

/**
 * Verify if a Cloudinary asset exists
 */
export async function verifyCloudinaryAsset(
  publicId: string,
  resourceType: 'video' | 'image' = 'video'
): Promise<boolean> {
  const baseUrl = resourceType === 'video' ? BASE_VIDEO : BASE_IMAGE
  const url = `${baseUrl}/${publicId}`

  try {
    const response = await fetch(url, { method: 'HEAD' })
    return response.ok
  } catch {
    return false
  }
}

/**
 * Get Cloudinary public ID from URL
 */
export function getPublicIdFromUrl(url: string): string | null {
  const patterns = [
    /\/video\/upload\/.*?\/(melodify\/.+)$/,
    /\/image\/upload\/.*?\/(melodify\/.+)$/,
    /\/upload\/.*?\/(melodify\/.+)$/,
  ]

  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }

  return null
}

/**
 * Extract public ID from various Cloudinary URL formats
 */
export function extractPublicId(url: string): string {
  // If it's already a public ID (no protocol)
  if (!url.startsWith('http')) return url

  // Try to extract from URL
  const extracted = getPublicIdFromUrl(url)
  if (extracted) return extracted

  // Fallback: return last path segment
  return url.split('/').pop() || url
}