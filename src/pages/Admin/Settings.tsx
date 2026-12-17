/**
 * Admin Settings: only controls that really do something
 */

import { LogOut, PanelLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/utils/helpers'
import { formatDisplayDate } from '@/utils/formatters'
import { Button } from '@/components/common/Button'
import { panel, PageBanner } from '@/components/admin/Catalog'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

export function Settings() {
  const { leftSidebar, collapseLeftSidebar, expandLeftSidebar } = useUIStore()
  const { user, profile, signOut } = useAuthStore()
  const navigate = useNavigate()
  const name = profile?.full_name || profile?.username || 'Admin'
  const compact = leftSidebar.isCollapsed
  const toggle = compact ? expandLeftSidebar : collapseLeftSidebar

  const details = [
    ['Username', profile ? `@${profile.username}` : '—'],
    ['Email', user?.email || '—'],
    ['Role', profile?.is_admin ? 'Admin' : 'User'],
    ['Joined', profile?.created_at ? formatDisplayDate(profile.created_at) : '—'],
  ]

  return (
    <div className="space-y-6">
      <PageBanner title="Settings" subtitle="Your account and how this panel looks" />

      <section className={cn(panel, 'p-6')}>
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-heading-md font-bold uppercase text-green-700">{name[0]}</span>
          <h2 className="text-heading-md font-bold text-text-primary">{name}</h2>
        </div>
        <dl className="mt-5 grid gap-4 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label} className="rounded-xl bg-surface-overlay px-4 py-3">
              <dt className="text-caption text-text-tertiary">{label}</dt>
              <dd className="break-all font-medium text-text-primary">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={cn(panel, 'flex items-center justify-between gap-4 p-6')}>
        <div className="flex items-center gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600"><PanelLeft className="h-5 w-5" /></span>
          <div>
            <p className="font-semibold text-text-primary">Compact sidebar</p>
            <p className="text-body-sm text-text-tertiary">Show icons only, for more room on wide screens</p>
          </div>
        </div>
        <button type="button" role="switch" aria-checked={compact} aria-label="Compact sidebar" onClick={toggle} className={cn('relative h-7 w-12 shrink-0 rounded-full transition-colors', compact ? 'bg-brand-green' : 'bg-border-default')}>
          <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', compact ? 'left-6' : 'left-1')} />
        </button>
      </section>

      <section className={cn(panel, 'flex items-center justify-between gap-4 p-6')}>
        <div>
          <p className="font-semibold text-text-primary">Sign out</p>
          <p className="text-body-sm text-text-tertiary">End your session on this device</p>
        </div>
        <Button variant="secondary" onClick={async () => { await signOut(); navigate('/login') }}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </section>
    </div>
  )
}
