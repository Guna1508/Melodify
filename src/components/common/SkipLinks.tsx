/**
 * Skip Links Component
 * Provides keyboard navigation shortcuts to main content areas
 */

import { cn } from '@/utils/helpers'

interface SkipLink {
  href: string
  label: string
}

const defaultSkipLinks: SkipLink[] = [
  { href: '#main-content', label: 'Skip to main content' },
  { href: '#player-bar', label: 'Skip to player controls' },
  { href: '#navigation', label: 'Skip to navigation' },
]

export function SkipLinks({ links = defaultSkipLinks }: { links?: SkipLink[] }) {
  return (
    <div className="sr-only focus-within:not-sr-only fixed top-0 left-0 z-[100] flex flex-col p-4">
      {links.map((link, index) => (
        <a
          key={link.href}
          href={link.href}
          className={cn(
            'text-center px-4 py-2 bg-brand-green text-surface-base font-medium rounded-lg',
            'focus:outline-none focus:ring-2 focus:ring-brand-green focus:ring-offset-2 focus:ring-offset-surface-base',
            'transition-all duration-150',
            index === 0 ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 focus:translate-y-0 focus:opacity-100'
          )}
        >
          {link.label}
        </a>
      ))}
    </div>
  )
}

/**
 * Main content wrapper with proper landmark
 */
export function MainContent({ children, id = 'main-content' }: { children: React.ReactNode; id?: string }) {
  return <main id={id} className="pt-16 pb-20 min-h-screen">{children}</main>
}

/**
 * Player region wrapper with proper landmark
 */
export function PlayerRegion({ children, id = 'player-bar' }: { children: React.ReactNode; id?: string }) {
  return <aside id={id} aria-label="Music player" className="fixed bottom-0 left-0 right-0 z-sticky">{children}</aside>
}

/**
 * Navigation region wrapper
 */
export function NavigationRegion({ children, id = 'navigation' }: { children: React.ReactNode; id?: string }) {
  return <nav id={id} aria-label="Main navigation">{children}</nav>
}