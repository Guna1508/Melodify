/**
 * Admin Users Management
 */

import { useEffect, useState } from 'react'
import { Eye, Loader2, Shield, ShieldOff, Trash2, User } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/common/Modal'
import { panel, PageBanner, SearchBar, EmptyState, Pager } from '@/components/admin/Catalog'
import { formatDisplayDate } from '@/utils/formatters'
import { getAdminUsers, toggleAdminStatus, deleteUser } from '@/services/supabase/admin'
import type { AdminUser } from '@/services/supabase/admin'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'

const iconButton = 'flex h-9 w-9 items-center justify-center rounded-full text-text-tertiary transition-colors disabled:cursor-not-allowed disabled:opacity-30'

export function Users() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(20)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const { addToast } = useUIStore()
  // your own row: removing your admin role or account would lock you out
  const myId = useAuthStore((s) => s.profile?.id)

  useEffect(() => {
    loadUsers()
  }, [page, search])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await getAdminUsers(page, limit, search)
      setUsers(data.users)
      setTotal(data.total)
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to load users', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const handleToggleAdmin = async (user: AdminUser) => {
    try {
      setTogglingId(user.id)
      await toggleAdminStatus(user.id, !user.is_admin)
      setUsers(prev => prev.map(u => u.id === user.id ? { ...u, is_admin: !u.is_admin } : u))
      setSelectedUser(prev => prev?.id === user.id ? { ...prev, is_admin: !user.is_admin } : prev)
      addToast({ type: 'success', title: 'Updated', message: `User ${user.is_admin ? 'removed from' : 'granted'} admin access` })
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (user: AdminUser) => {
    if (!confirm(`Are you sure you want to delete user "${user.username}"? This action cannot be undone.`)) return
    try {
      setDeletingId(user.id)
      await deleteUser(user.id)
      setUsers(prev => prev.filter(u => u.id !== user.id))
      setTotal(prev => prev - 1)
      addToast({ type: 'success', title: 'Deleted', message: 'User has been removed' })
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageBanner title="Users" subtitle={loading && users.length === 0 ? 'Loading accounts...' : `${total} ${total === 1 ? 'account' : 'accounts'} on Melodify`} />
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search users by name, username or email" />

      {loading && users.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className={`${panel} h-16 animate-pulse`} />)}
        </div>
      ) : users.length === 0 ? (
        <EmptyState icon={User} text={search ? 'No users match your search.' : 'No users registered yet.'} />
      ) : (
        <ul className={`${panel} divide-y divide-border-subtle`}>
          {users.map((user) => (
            <li key={user.id} className="flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-overlay sm:gap-4 sm:px-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-500/10 font-semibold uppercase text-green-700">
                {(user.full_name || user.username)[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-text-primary">{user.full_name || user.username}</p>
                <p className="truncate text-body-sm text-text-tertiary">{user.email || `@${user.username}`}</p>
              </div>
              {user.is_admin && <span className="rounded-full bg-green-500/10 px-3 py-1 text-caption font-semibold text-green-700">Admin</span>}
              <span className="hidden w-28 text-right text-body-sm text-text-tertiary md:block">{formatDisplayDate(user.created_at)}</span>
              <div className="flex shrink-0 items-center gap-1">
                <button type="button" className={cn(iconButton, 'hover:bg-blue-500/10 hover:text-blue-600')} onClick={() => setSelectedUser(user)} aria-label={`View ${user.username}`}>
                  <Eye className="h-4 w-4" />
                </button>
                <button type="button" className={cn(iconButton, 'hover:bg-green-500/10 hover:text-green-700')} onClick={() => handleToggleAdmin(user)} disabled={togglingId === user.id || user.id === myId} aria-label={`${user.is_admin ? 'Remove admin from' : 'Make admin'} ${user.username}`} title={user.is_admin ? 'Remove admin' : 'Make admin'}>
                  {togglingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : user.is_admin ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                </button>
                <button type="button" className={cn(iconButton, 'hover:bg-red-500/10 hover:text-brand-red')} onClick={() => handleDelete(user)} disabled={deletingId === user.id || user.id === myId} aria-label={`Delete ${user.username}`}>
                  {deletingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} total={total} limit={limit} onPage={setPage} />

      {/* User Details Modal */}
      {selectedUser && (
        <Modal isOpen onClose={() => setSelectedUser(null)} size="lg">
          <ModalHeader>
            <h2 className="text-heading-md font-semibold">User Details</h2>
          </ModalHeader>
          <ModalBody className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-green to-brand-teal flex items-center justify-center text-white text-2xl font-bold">
                {selectedUser.full_name?.[0] || selectedUser.username[0] || 'U'}
              </div>
              <div>
                <h3 className="text-heading-lg font-bold text-text-primary">{selectedUser.full_name || selectedUser.username}</h3>
                <p className="text-text-tertiary">@{selectedUser.username}</p>
              </div>
              {selectedUser.is_admin && <Badge variant="primary"><Shield className="h-3 w-3 mr-1" /> Admin</Badge>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Email</p>
                <p className="text-text-primary">{selectedUser.email || '—'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Joined</p>
                <p className="text-text-primary">{formatDisplayDate(selectedUser.created_at)}</p>
              </div>
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Liked Songs</p>
                <p className="text-text-primary">{selectedUser.stats.liked_songs_count}</p>
              </div>
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Playlists</p>
                <p className="text-text-primary">{selectedUser.stats.playlists_count}</p>
              </div>
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Saved Albums</p>
                <p className="text-text-primary">{selectedUser.stats.saved_albums_count}</p>
              </div>
              <div className="space-y-1">
                <p className="text-caption text-text-tertiary">Followed Artists</p>
                <p className="text-text-primary">{selectedUser.stats.followed_artists_count}</p>
              </div>
            </div>

            {selectedUser.settings && (
              <div className="p-4 bg-surface-highlight/50 rounded-xl">
                <h4 className="font-medium text-text-primary mb-3">Settings</h4>
                <div className="grid grid-cols-2 gap-4 text-body-sm">
                  <div><span className="text-text-tertiary">Theme:</span> <span className="ml-2 capitalize">{selectedUser.settings.theme}</span></div>
                  <div><span className="text-text-tertiary">Autoplay:</span> <span className="ml-2">{selectedUser.settings.autoplay ? 'On' : 'Off'}</span></div>
                  <div><span className="text-text-tertiary">Explicit Content:</span> <span className="ml-2">{selectedUser.settings.explicit_content ? 'Allowed' : 'Blocked'}</span></div>
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={() => setSelectedUser(null)}>Close</Button>
            <Button variant={selectedUser.is_admin ? 'ghost' : 'primary'} disabled={selectedUser.id === myId} onClick={() => handleToggleAdmin(selectedUser)}>
              {selectedUser.is_admin ? 'Remove Admin' : 'Make Admin'}
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  )
}
