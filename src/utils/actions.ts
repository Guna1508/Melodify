/**
 * Small user-facing actions shared across pages
 */

import { useUIStore } from '@/stores/uiStore'

export const toast = (title: string, message?: string) => useUIStore.getState().addToast({ type: 'success', title, message })

export const toastError = (title: string) => (error: unknown) => {
  const message = (error as { message?: string })?.message
  useUIStore.getState().addToast({ type: 'error', title, message })
}

/** Native share sheet where there is one, otherwise copy the link */
export async function share(title: string, path: string) {
  const url = window.location.origin + path
  try {
    if (navigator.share) await navigator.share({ title, url })
    else {
      await navigator.clipboard.writeText(url)
      toast('Link copied', url)
    }
  } catch (error) {
    if ((error as Error).name !== 'AbortError') toastError('Could not share')(error)
  }
}

/** A shuffled copy */
export function shuffled<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
