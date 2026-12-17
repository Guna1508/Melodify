/**
 * Sidebar Component (desktop)
 */

import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Compass, Disc, Heart, History, Home, ListMusic, Music, PlusCircle, Search, Settings, Users } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { useUIStore } from '@/stores/uiStore'

const navigation = [
  { name: 'Home', href: '/home', icon: Home },
  { name: 'Explore', href: '/explore', icon: Compass },
  { name: 'Search', href: '/search', icon: Search },
]

const library = [
  { name: 'Liked Songs', href: '/liked-songs', icon: Heart },
  { name: 'Recently Played', href: '/recently-played', icon: History },
  { name: 'Playlists', href: '/library', icon: ListMusic },
  { name: 'Artists', href: '/library/artists', icon: Users },
  { name: 'Albums', href: '/library/albums', icon: Disc },
]

export function Sidebar() {
  const { leftSidebar, collapseLeftSidebar, expandLeftSidebar, openModal } = useUIStore()
  const collapsed = leftSidebar.isCollapsed

  const itemClass = 'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-colors'
  const link = (item: (typeof navigation)[number]) => (
    <NavLink
      key={item.name}
      to={item.href}
      end
      title={item.name}
      aria-label={item.name}
      className={({ isActive }) => cn(itemClass, collapsed && 'justify-center', isActive ? 'bg-brand-green/10 text-brand-green' : 'text-text-secondary hover:bg-surface-overlay hover:text-text-primary')}
    >
      <item.icon className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
      {!collapsed && <span>{item.name}</span>}
    </NavLink>
  )

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-sticky bg-surface-base border-r border-border-subtle transition-all',
        collapsed ? 'w-[72px]' : 'w-[240px]'
      )}
    >
      <div className={cn('h-[64px] flex items-center gap-2 px-4 border-b border-border-subtle', collapsed && 'justify-center px-0')}>
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-green"><Music className="h-5 w-5 text-white" /></span>
        {!collapsed && <span className="font-bold text-heading-sm text-text-primary">Melodify</span>}
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1 pb-[100px]" aria-label="Main navigation">
        {navigation.map(link)}
        <div className="h-px bg-border-subtle my-3" />
        {library.map(link)}
        <button
          type="button"
          onClick={() => openModal('playlist-form')}
          title="Create playlist"
          aria-label="Create playlist"
          className={cn(itemClass, collapsed && 'justify-center', 'text-text-secondary hover:bg-surface-overlay hover:text-text-primary')}
        >
          <PlusCircle className="h-5 w-5 flex-shrink-0" />
          {!collapsed && <span>Create playlist</span>}
        </button>
        <div className="h-px bg-border-subtle my-3" />
        {link({ name: 'Settings', href: '/settings', icon: Settings })}
      </nav>

      <button
        onClick={collapsed ? expandLeftSidebar : collapseLeftSidebar}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-surface-elevated border border-border-subtle flex items-center justify-center"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
      >
        {collapsed ? <ChevronRight className="h-4 w-4 text-text-secondary" /> : <ChevronLeft className="h-4 w-4 text-text-secondary" />}
      </button>
    </aside>
  )
}
