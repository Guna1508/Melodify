/**
 * Formatting Utilities
 */

import { format, formatDistanceToNow, parseISO, isValid } from 'date-fns'

/**
 * Format duration in seconds to MM:SS or HH:MM:SS
 */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

/**
 * Format duration to human readable (e.g., "3 min", "1 hr 30 min")
 */
export function formatDurationHuman(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0 sec'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  const parts: string[] = []
  if (hours > 0) parts.push(`${hours} hr${hours > 1 ? 's' : ''}`)
  if (minutes > 0) parts.push(`${minutes} min${minutes > 1 ? 's' : ''}`)
  if (secs > 0 && hours === 0) parts.push(`${secs} sec${secs > 1 ? 's' : ''}`)

  return parts.join(' ') || '0 sec'
}

/**
 * Format large numbers (e.g., 1.2K, 5.5M)
 */
export function formatNumber(num: number): string {
  if (!Number.isFinite(num)) return '0'

  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`
  }
  return num.toString()
}

/**
 * Format date to relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(dateString: string): string {
  try {
    const date = parseISO(dateString)
    if (!isValid(date)) return ''
    return formatDistanceToNow(date, { addSuffix: true })
  } catch {
    return ''
  }
}

/**
 * Format date to display format (e.g., "Jan 15, 2024")
 */
export function formatDisplayDate(dateString: string): string {
  try {
    const date = parseISO(dateString)
    if (!isValid(date)) return ''
    return format(date, 'MMM d, yyyy')
  } catch {
    return ''
  }
}

/**
 * Format date to year only
 */
export function formatYear(dateString: string): string {
  try {
    const date = parseISO(dateString)
    if (!isValid(date)) return ''
    return format(date, 'yyyy')
  } catch {
    return ''
  }
}

/**
 * Format release date for display (shows year if old, full date if recent)
 */
export function formatReleaseDate(dateString: string): string {
  try {
    const date = parseISO(dateString)
    if (!isValid(date)) return ''

    const now = new Date()
    const diffYears = now.getFullYear() - date.getFullYear()

    if (diffYears > 1) {
      return format(date, 'yyyy')
    }
    return format(date, 'MMM d, yyyy')
  } catch {
    return ''
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 1) + '…'
}

/**
 * Generate initials from name
 */
export function getInitials(name: string, maxLength = 2): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, maxLength)
}

/**
 * Generate color from string (for avatar backgrounds)
 */
export function stringToColor(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }

  const hue = hash % 360
  return `hsl(${hue}, 65%, 45%)`
}

/**
 * Format file size
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * Format audio bitrate
 */
export function formatBitrate(kbps: number): string {
  if (kbps >= 1000) {
    return `${(kbps / 1000).toFixed(1)} Mbps`
  }
  return `${kbps} kbps`
}

/**
 * Get audio quality label from bitrate
 */
export function getQualityLabel(kbps: number): string {
  if (kbps >= 320) return 'Very High'
  if (kbps >= 256) return 'High'
  if (kbps >= 192) return 'Normal'
  if (kbps >= 128) return 'Low'
  return 'Very Low'
}

/**
 * Parse duration string (MM:SS or HH:MM:SS) to seconds
 */
export function parseDuration(duration: string): number {
  const parts = duration.split(':').map(Number)
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1]
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2]
  }
  return 0
}

/**
 * Calculate playback progress percentage
 */
export function calculateProgress(current: number, total: number): number {
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, (current / total) * 100))
}