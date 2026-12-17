/**
 * Mobile Bottom Navigation
 */

import { NavLink } from 'react-router-dom'
import { Compass, Home, Library, Search, User } from 'lucide-react'
import { cn } from '@/utils/helpers'

const ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/library', label: 'Library', icon: Library },
  { to: '/profile', label: 'Profile', icon: User },
]

export function MobileBottomNav() {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-fixed h-16 grid grid-cols-5 bg-surface-elevated border-t border-border-subtle" aria-label="Mobile navigation">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => cn('flex flex-col items-center justify-center gap-1 text-[10px] font-medium', isActive ? 'text-brand-green' : 'text-text-tertiary')}>
          <Icon className="h-5 w-5" /> {label}
        </NavLink>
      ))}
    </nav>
  )
}
