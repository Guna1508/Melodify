/**
 * Header Component
 */

import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Monitor, Moon, Music, Search, Settings, Shield, Sun, User } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { useSignOut } from '@/hooks/useSignOut'
import { Avatar } from '@/components/common/Avatar'
import { Dropdown } from '@/components/common/Dropdown'
import type { DropdownItem } from '@/types/ui'

function Logo({ to }: { to: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 shrink-0" aria-label="Melodify Home">
      <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-green">
        <Music className="h-5 w-5 text-white" />
      </span>
      <span className="font-bold text-heading-sm text-text-primary hidden sm:block">Melodify</span>
    </Link>
  )
}

/** Signed-out pages */
export function PublicHeader() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return (
    <header className="fixed top-0 left-0 right-0 z-sticky h-[64px] bg-surface-base/80 backdrop-blur-lg border-b border-border-subtle">
      <div className="h-full px-4 flex items-center justify-between max-w-screen-2xl mx-auto">
        <Logo to="/" />
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <Link to="/home" className="text-body-sm text-text-secondary hover:text-text-primary">Open player</Link>
          ) : (
            <>
              <Link to="/login" className="text-body-sm text-text-secondary hover:text-text-primary">Log in</Link>
              <Link to="/register" className="px-3 py-1.5 rounded-full bg-brand-green text-body-sm font-medium text-white">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export function Header() {
  const profile = useAuthStore((s) => s.profile)
  const { theme, setTheme, searchQuery, setSearchQuery } = useUIStore()
  const signOut = useSignOut()
  const navigate = useNavigate()
  const onSearch = useLocation().pathname === '/search'
  const icon = 'h-4 w-4'

  const items: DropdownItem[] = [
    { label: 'Profile', icon: <User className={icon} />, onClick: () => navigate('/profile') },
    { label: 'Settings', icon: <Settings className={icon} />, onClick: () => navigate('/settings') },
    ...(profile?.is_admin ? [{ label: 'Admin', icon: <Shield className={icon} />, onClick: () => navigate('/admin') }] : []),
    theme === 'light'
      ? { label: 'Dark mode', icon: <Moon className={icon} />, onClick: () => setTheme('dark') }
      : { label: 'Light mode', icon: <Sun className={icon} />, onClick: () => setTheme('light') },
    ...(theme !== 'system' ? [{ label: 'Match system', icon: <Monitor className={icon} />, onClick: () => setTheme('system') }] : []),
    { label: 'Log out', icon: <LogOut className={icon} />, variant: 'danger', onClick: signOut },
  ]

  return (
    <header className="sticky top-0 z-sticky h-[64px] flex-shrink-0 bg-surface-base/90 backdrop-blur-lg border-b border-border-subtle">
      <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="lg:hidden"><Logo to="/home" /></div>

        {/* The search page has its own box */}
        <div className="relative flex-1 max-w-md hidden md:block">
          {!onSearch && (
            <>
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search"
                placeholder="Search songs, artists, albums…"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  navigate('/search')
                }}
                className="w-full pl-10 pr-4 py-2 rounded-full bg-surface-overlay border border-border-subtle text-body-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-green"
              />
            </>
          )}
        </div>

        <Dropdown
          trigger={
            <button type="button" aria-label="Account menu" className="flex rounded-full focus-visible:ring-2 focus-visible:ring-brand-green">
              <Avatar src={profile?.avatar_url ?? undefined} name={profile?.username} size="sm" />
            </button>
          }
          items={items}
          align="end"
        />
      </div>
    </header>
  )
}
