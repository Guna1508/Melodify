/**
 * Apply the chosen theme to the page
 */

import { useEffect } from 'react'
import { useUIStore } from '@/stores/uiStore'

export function useTheme() {
  const theme = useUIStore((s) => s.theme)

  useEffect(() => {
    const system = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => document.body.classList.toggle('theme-light', theme === 'light' || (theme === 'system' && system.matches))
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])
}
