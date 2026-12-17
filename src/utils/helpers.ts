/**
 * Helper Utilities
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge class names with tailwind-merge
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return (...args: Parameters<T>) => {
    if (timeoutId) clearTimeout(timeoutId)
    timeoutId = setTimeout(() => { fn(...args) }, delay)
  }
}

/**
 * Debounce function for async functions
 */
export function debounceAsync<T extends (...args: Parameters<T>) => Promise<ReturnType<T>>>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
    if (timeoutId) clearTimeout(timeoutId)

    return new Promise<Awaited<ReturnType<T>>>((resolve, reject) => {
      timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args)
          resolve(result)
        } catch (error) {
          reject(error)
        }
      }, delay)
    })
  }
}

/**
 * Throttle function
 */
export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      fn(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Generate unique ID
 */
export function generateId(prefix = ''): string {
  return `${prefix}${Math.random().toString(36).slice(2, 11)}`
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * Check if object is empty
 */
export function isEmpty(obj: unknown): boolean {
  if (obj === null || obj === undefined) return true
  if (Array.isArray(obj)) return obj.length === 0
  if (typeof obj === 'object') return Object.keys(obj as Record<string, unknown>).length === 0
  return false
}

/**
 * Get nested value from object using dot notation
 */
export function getNestedValue<T>(obj: Record<string, unknown>, path: string): T | undefined {
  return path.split('.').reduce((current: unknown, key: string) => {
    if (current && typeof current === 'object' && key in current) {
      return (current as Record<string, unknown>)[key]
    }
    return undefined
  }, obj) as T | undefined
}

/**
 * Set nested value in object using dot notation
 */
export function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const result = { ...obj }
  const keys = path.split('.')
  let current: Record<string, unknown> = result

  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i]
    if (!(key in current) || typeof current[key] !== 'object' || current[key] === null) {
      current[key] = {}
    }
    current = { ...(current[key] as Record<string, unknown>) }
  }

  current[keys[keys.length - 1]] = value
  return result
}

/**
 * Group array by key
 */
export function groupBy<T>(array: T[], key: keyof T | ((item: T) => string)): Record<string, T[]> {
  return array.reduce((groups: Record<string, T[]>, item: T) => {
    const groupKey = typeof key === 'function' ? key(item) : String(item[key])
    if (!groups[groupKey]) {
      groups[groupKey] = []
    }
    groups[groupKey].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

/**
 * Sort array by key
 */
export function sortBy<T>(
  array: T[],
  key: keyof T | ((item: T) => string | number | Date),
  direction: 'asc' | 'desc' = 'asc'
): T[] {
  return [...array].sort((a, b) => {
    const aVal = typeof key === 'function' ? key(a) : a[key]
    const bVal = typeof key === 'function' ? key(b) : b[key]

    const aComparable = aVal instanceof Date ? aVal.getTime() : aVal
    const bComparable = bVal instanceof Date ? bVal.getTime() : bVal

    if (aComparable < bComparable) return direction === 'asc' ? -1 : 1
    if (aComparable > bComparable) return direction === 'asc' ? 1 : -1
    return 0
  })
}

/**
 * Unique array by key
 */
export function uniqueBy<T>(array: T[], key: keyof T | ((item: T) => string | number)): T[] {
  const seen = new Set<string | number>()
  return array.filter((item) => {
    const val = typeof key === 'function' ? key(item) : item[key]
    const valKey = String(val)
    if (seen.has(valKey)) return false
    seen.add(valKey)
    return true
  })
}

/**
 * Chunk array into smaller arrays
 */
export function chunk<T>(array: T[], size: number): T[][] {
  if (size <= 0) return []
  const result: T[][] = []
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size))
  }
  return result
}

/**
 * Sleep/delay utility
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Retry function with exponential backoff
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    retries?: number
    baseDelay?: number
    maxDelay?: number
    onRetry?: (error: Error, attempt: number) => void
  } = {}
): Promise<T> {
  const { retries = 3, baseDelay = 1000, maxDelay = 10000, onRetry } = options

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))

      if (attempt === retries) break

      const delay = Math.min(baseDelay * Math.pow(2, attempt), maxDelay)
      if (onRetry) onRetry(lastError, attempt + 1)
      await sleep(delay)
    }
  }

  throw lastError
}

/**
 * Create event emitter
 */
export function createEventEmitter<T extends Record<string, unknown[]>>() {
  const listeners: { [K in keyof T]?: Set<(...args: T[K]) => void> } = {}

  return {
    on<K extends keyof T>(event: K, listener: (...args: T[K]) => void) {
      if (!listeners[event]) listeners[event] = new Set()
      listeners[event]!.add(listener)
      return () => this.off(event, listener)
    },
    off<K extends keyof T>(event: K, listener: (...args: T[K]) => void) {
      listeners[event]?.delete(listener)
    },
    emit<K extends keyof T>(event: K, ...args: T[K]) {
      listeners[event]?.forEach((listener) => listener(...args))
    },
    removeAllListeners<K extends keyof T>(event?: K) {
      if (event) {
        listeners[event]?.clear()
      } else {
        Object.keys(listeners).forEach((key) => listeners[key as keyof T]?.clear())
      }
    },
  }
}

/**
 * Check if running in browser
 */
export const isBrowser = typeof window !== 'undefined'

/**
 * Get CSS variable value
 */
export function getCSSVariable(name: string): string {
  if (!isBrowser) return ''
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

/**
 * Set CSS variable value
 */
export function setCSSVariable(name: string, value: string): void {
  if (!isBrowser) return
  document.documentElement.style.setProperty(name, value)
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!isBrowser) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/**
 * Download blob as file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  if (!isBrowser) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Parse query string to object
 */
export function parseQueryString(query: string): Record<string, string> {
  const params = new URLSearchParams(query)
  const result: Record<string, string> = {}
  params.forEach((value, key) => {
    result[key] = value
  })
  return result
}

/**
 * Build query string from object
 */
export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value))
    }
  })
  return searchParams.toString()
}