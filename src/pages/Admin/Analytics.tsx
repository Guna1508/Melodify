/**
 * Admin Analytics: every figure comes from the database
 */

import { useEffect, useState } from 'react'
import { BarChart3, Music, TrendingUp, Users } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { formatNumber } from '@/utils/formatters'
import { panel, PageBanner, Columns, GenreBars, signupsPerDay } from '@/components/admin/Catalog'
import { getDashboardStats, getAdminSongs, getAdminUsers } from '@/services/supabase/admin'
import type { DashboardStats, AdminSong, AdminUser } from '@/services/supabase/admin'
import { useUIStore } from '@/stores/uiStore'

export function Analytics() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [songs, setSongs] = useState<AdminSong[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [days, setDays] = useState(7)
  const { addToast } = useUIStore()

  useEffect(() => {
    Promise.all([getDashboardStats(), getAdminSongs(1, 1000), getAdminUsers(1, 1000)])
      .then(([statsData, songsData, usersData]) => {
        setStats(statsData)
        setSongs(songsData.songs)
        setUsers(usersData.users)
      })
      .catch((err) => addToast({ type: 'error', title: 'Failed to load analytics', message: err instanceof Error ? err.message : 'Unknown error' }))
  }, [addToast])

  const signups = signupsPerDay(users, days)
  const joined = signups.reduce((sum, d) => sum + d.value, 0)
  const topSongs = songs.filter((s) => s.play_count > 0).sort((a, b) => b.play_count - a.play_count).slice(0, 5)
  const activity = (u: AdminUser) => u.stats.liked_songs_count + u.stats.playlists_count
  const activeUsers = users.filter((u) => activity(u) > 0).sort((a, b) => activity(b) - activity(a)).slice(0, 5)

  const tiles = [
    { label: 'Total plays', value: stats && formatNumber(stats.total_plays), icon: TrendingUp, tint: 'bg-green-500/10 text-green-700' },
    { label: 'Average plays per song', value: stats && (stats.total_songs ? Math.round(stats.total_plays / stats.total_songs) : 0), icon: BarChart3, tint: 'bg-violet-500/10 text-violet-600' },
    { label: 'Songs', value: stats && formatNumber(stats.total_songs), icon: Music, tint: 'bg-amber-500/10 text-amber-600' },
    { label: 'Users', value: stats && formatNumber(stats.total_users), icon: Users, tint: 'bg-blue-500/10 text-blue-600' },
  ]

  const ranking = (title: string, empty: string, rows: { id: string; name: string; detail: string; value: number; unit: string }[]) => (
    <div className={cn(panel, 'p-6')}>
      <h2 className="mb-4 text-body-lg font-semibold text-text-primary">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-body-sm text-text-tertiary">{empty}</p>
      ) : (
        <ol className="space-y-3">
          {rows.map((row, i) => (
            <li key={row.id} className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-overlay text-body-sm font-semibold text-text-secondary">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-text-primary">{row.name}</p>
                <p className="truncate text-caption text-text-tertiary">{row.detail}</p>
              </div>
              <span className="text-body-sm text-text-secondary">{row.value.toLocaleString()} {row.unit}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <PageBanner title="Analytics" subtitle="How your library and audience are doing" />

      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon, tint }) => (
          <div key={label} className={cn(panel, 'p-5')}>
            <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', tint)}>
              <Icon className="h-5 w-5" />
            </span>
            <p className="mt-4 text-heading-xl font-bold text-text-primary">{value ?? '—'}</p>
            <p className="text-body-sm text-text-tertiary">{label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <div className={cn(panel, 'p-6 lg:col-span-3')}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-body-lg font-semibold text-text-primary">New users: {joined}</h2>
            <div className="flex gap-1 rounded-full bg-surface-overlay p-1" role="group" aria-label="Time range">
              {[7, 30].map((n) => (
                <button key={n} type="button" onClick={() => setDays(n)} aria-pressed={days === n} className={cn('rounded-full px-3 py-1 text-caption font-semibold', days === n ? 'bg-surface-elevated text-text-primary shadow-sm' : 'text-text-tertiary')}>
                  {n} days
                </button>
              ))}
            </div>
          </div>
          <Columns data={signups} unit="new users" />
        </div>
        <div className={cn(panel, 'p-6 lg:col-span-2')}>
          <h2 className="mb-4 text-body-lg font-semibold text-text-primary">Songs by genre</h2>
          <GenreBars songs={songs} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {ranking('Top songs', 'No songs have been played yet.', topSongs.map((s) => ({ id: s.id, name: s.title, detail: s.artist_name, value: s.play_count, unit: s.play_count === 1 ? 'play' : 'plays' })))}
        {ranking('Most active users', 'No likes or playlists to show yet.', activeUsers.map((u) => ({ id: u.id, name: u.full_name || u.username, detail: `@${u.username}`, value: activity(u), unit: 'likes and playlists' })))}
      </section>
    </div>
  )
}
