/**
 * Admin Sidebar Navigation
 */

import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Music,
  UserPlus,
  Album,
  Settings,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/utils/helpers'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/users', label: 'Users', icon: Users },
  { path: '/admin/songs', label: 'Songs', icon: Music },
  { path: '/admin/artists', label: 'Artists', icon: UserPlus },
  { path: '/admin/albums', label: 'Albums', icon: Album },
  { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/admin/settings', label: 'Settings', icon: Settings },
]

export function AdminSidebar() {
  const location = useLocation()
  const signOut = useAuthStore((s) => s.signOut)
  const { leftSidebar, collapseLeftSidebar, expandLeftSidebar } = useUIStore()
  const isCollapsed = leftSidebar.isCollapsed
  const toggleLeftSidebar = isCollapsed ? expandLeftSidebar : collapseLeftSidebar

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-full flex flex-col bg-surface-elevated border-r border-border-subtle shadow-sm transition-all duration-300 ease-standard',
        isCollapsed ? 'w-[72px]' : 'w-[72px] lg:w-[260px]'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center justify-between h-16 px-4 border-b border-border-subtle/50', isCollapsed && 'justify-center')}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-brand-green to-brand-teal shadow-lg shadow-brand-green/30">
              <Music className="h-6 w-6 text-white" />
            </div>
          </div>
          {!isCollapsed && (
            <span className="hidden lg:block font-bold text-heading-sm text-text-primary tracking-tight">Melodify</span>
          )}
        </div>
        <button
          onClick={toggleLeftSidebar}
          className={cn(
            'hidden lg:block p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-highlight transition-all duration-200',
            isCollapsed && 'mx-auto'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1" role="navigation" aria-label="Admin navigation">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive: active }) => cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm font-medium transition-all duration-200',
                'group relative overflow-hidden',
                active
                  ? 'bg-brand-green/10 text-brand-green border border-brand-green/20'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-highlight',
                isCollapsed && 'justify-center px-2'
              )}
              title={isCollapsed ? item.label : undefined}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={cn('h-5 w-5 flex-shrink-0 transition-transform duration-200', isActive && 'scale-110')} aria-hidden="true" />
              {!isCollapsed && <span className="hidden lg:inline">{item.label}</span>}
              {isActive && !isCollapsed && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-brand-green rounded-r-full" />
              )}
            </NavLink>
          )
        })}

        {/* Divider */}
        <div className="my-4 border-t border-border-subtle/50" />

        {/* Logout */}
        <button
          onClick={async () => { await signOut(); window.location.href = '/login' }}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-body-sm font-medium text-text-secondary hover:text-brand-red hover:bg-brand-red/10 transition-all duration-200',
            isCollapsed && 'justify-center px-2'
          )}
          title={isCollapsed ? 'Logout' : undefined}
        >
          <LogOut className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
          {!isCollapsed && <span className="hidden lg:inline">Logout</span>}
        </button>
      </nav>

      {/* Bottom info */}
      {!isCollapsed && (
        <div className="hidden lg:block p-4 border-t border-border-subtle/50">
          <p className="text-caption text-text-tertiary text-center">
            Melodify Admin v1.0
          </p>
        </div>
      )}
    </aside>
  )
}