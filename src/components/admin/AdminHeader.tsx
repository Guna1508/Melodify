/**
 * Admin Header
 */

import { Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { Button } from '@/components/common/Button'

export function AdminHeader() {
  const { user, profile, signOut } = useAuthStore()
  const name = profile?.full_name || profile?.username || 'Admin'

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center justify-between gap-3 px-4 lg:px-8 bg-surface-elevated/90 backdrop-blur border-b border-border-subtle">
      <Link to="/home" className="text-body-sm font-medium text-text-secondary hover:text-brand-green transition-colors">
        ← Back to app
      </Link>
      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden sm:block text-right min-w-0">
          <p className="text-body-sm font-semibold text-text-primary truncate">{name}</p>
          <p className="text-caption text-text-tertiary truncate">{user?.email}</p>
        </div>
        <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-brand-green to-brand-teal flex items-center justify-center text-white font-semibold uppercase">
          {name[0]}
        </div>
        <Button variant="ghost" size="sm" aria-label="Sign out" onClick={async () => { await signOut(); window.location.href = '/login' }}>
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}
