/**
 * Admin Dashboard: quick actions, live counts, two small charts and the latest activity
 */

import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Album, ArrowRight, Music, Plus, RefreshCw, UserPlus, Users } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { formatDuration, formatNumber, formatRelativeTime } from '@/utils/formatters'
import { Button } from '@/components/common/Button'
import { panel, PlayCover, usePreview, Columns, GenreBars, signupsPerDay } from '@/components/admin/Catalog'
import { useAuthStore } from '@/stores/authStore'
import { getDashboardStats, getAdminUsers, getAdminSongs } from '@/services/supabase/admin'
import type { DashboardStats, AdminUser, AdminSong } from '@/services/supabase/admin'


const actions = [
  { label: 'Add song', to: '/admin/songs?new=1', icon: Music },
  { label: 'Add artist', to: '/admin/artists?new=1', icon: UserPlus },
  { label: 'Add album', to: '/admin/albums?new=1', icon: Album },
]

function SectionTitle({ title, to }: { title: string; to: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-body-lg font-semibold text-text-primary">{title}</h2>
      <Link to={to} className="flex items-center gap-1 text-body-sm font-medium text-text-secondary hover:text-brand-green">
        View all <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}

export function Dashboard() {
  const profile = useAuthStore((s) => s.profile)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [songs, setSongs] = useState<AdminSong[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { player, playingId, toggle } = usePreview()

  const load = async () => {
    try {
      setLoading(true)
      setError(null)
      const [statsData, songsData, usersData] = await Promise.all([
        getDashboardStats(),
        getAdminSongs(1, 1000),
        getAdminUsers(1, 1000),
      ])
      setStats(statsData)
      setSongs(songsData.songs)
      setUsers(usersData.users)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const signups = signupsPerDay(users, 7)

  const cards = [
    { label: 'Users', value: stats?.total_users, today: stats?.new_users_today, to: '/admin/users', icon: Users, tint: 'bg-blue-500/10 text-blue-600' },
    { label: 'Songs', value: stats?.total_songs, today: stats?.new_songs_today, to: '/admin/songs', icon: Music, tint: 'bg-green-500/10 text-green-700' },
    { label: 'Artists', value: stats?.total_artists, to: '/admin/artists', icon: UserPlus, tint: 'bg-violet-500/10 text-violet-600' },
    { label: 'Albums', value: stats?.total_albums, to: '/admin/albums', icon: Album, tint: 'bg-amber-500/10 text-amber-600' },
  ]

  return (
    <div className="space-y-6">
      {player}

      {/* Welcome and quick actions */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f7a3a] via-[#128a57] to-[#0f766e] p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-white/10" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-heading-xl font-bold">Hello, {profile?.full_name || profile?.username || 'Admin'} 👋</h1>
            <p className="mt-1 text-body-md text-white/85">
              {stats ? `${formatNumber(stats.total_songs)} ${stats.total_songs === 1 ? 'song' : 'songs'} and ${formatNumber(stats.total_plays)} ${stats.total_plays === 1 ? 'play' : 'plays'} so far.` : 'Loading your library...'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {actions.map(({ label, to, icon: Icon }, i) => (
              <Link
                key={label}
                to={to}
                className={cn(
                  'flex items-center gap-2 rounded-full px-5 py-3 text-body-sm font-semibold transition-transform hover:-translate-y-0.5',
                  i === 0 ? 'bg-white text-[#0f7a3a] shadow-md' : 'bg-white/15 text-white hover:bg-white/25'
                )}
              >
                {i === 0 ? <Plus className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className={cn(panel, 'flex items-center justify-between gap-4 p-4')}>
          <p className="text-brand-red">{error}</p>
          <Button variant="secondary" onClick={load}>
            <RefreshCw className="mr-2 h-4 w-4" /> Retry
          </Button>
        </div>
      )}

      {/* Counts */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(({ label, value, today, to, icon: Icon, tint }) => (
          <Link key={label} to={to} className={cn(panel, 'group p-5 transition-all hover:-translate-y-0.5 hover:shadow-md')}>
            <div className="flex items-center justify-between">
              <span className={cn('flex h-11 w-11 items-center justify-center rounded-xl', tint)}>
                <Icon className="h-5 w-5" />
              </span>
              <ArrowRight className="h-4 w-4 text-text-disabled transition-transform group-hover:translate-x-1 group-hover:text-brand-green" />
            </div>
            <p className="mt-4 text-heading-xl font-bold text-text-primary">{loading ? '—' : formatNumber(value || 0)}</p>
            <p className="text-body-sm text-text-tertiary">
              {label}
              {!!today && <span className="ml-2 font-semibold text-green-700">+{today} today</span>}
            </p>
          </Link>
        ))}
      </section>

      {/* Charts */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className={cn(panel, 'p-6 lg:col-span-3')}>
          <SectionTitle title="New users, last 7 days" to="/admin/users" />
          <Columns data={signups} unit="new users" />
        </div>
        <div className={cn(panel, 'p-6 lg:col-span-2')}>
          <SectionTitle title="Songs by genre" to="/admin/songs" />
          <GenreBars songs={songs} />
        </div>
      </section>

      {/* Latest */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className={cn(panel, 'p-6 lg:col-span-3')}>
          <SectionTitle title="Latest songs" to="/admin/songs" />
          {!loading && songs.length === 0 && (
            <p className="py-8 text-center text-body-sm text-text-tertiary">No songs yet. Use “Add song” above.</p>
          )}
          <ul className="divide-y divide-border-subtle">
            {songs.slice(0, 5).map((song) => (
              <li key={song.id} className="flex items-center gap-3 py-3">
                <PlayCover title={song.title} artwork={song.artwork_url} playing={playingId === song.id} onClick={() => toggle(song.id, song.audio_url)} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text-primary">{song.title}</p>
                  <p className="truncate text-body-sm text-text-tertiary">{song.artist_name}</p>
                </div>
                <span className="text-body-sm tabular-nums text-text-secondary">{formatDuration(song.duration)}</span>
                <span className="hidden w-28 text-right text-caption text-text-tertiary sm:block">{formatRelativeTime(song.created_at)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={cn(panel, 'p-6 lg:col-span-2')}>
          <SectionTitle title="Newest users" to="/admin/users" />
          <ul className="space-y-3">
            {users.slice(0, 5).map((u) => (
              <li key={u.id} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-500/10 font-semibold uppercase text-green-700">
                  {(u.full_name || u.username)[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-text-primary">{u.full_name || u.username}</p>
                  <p className="truncate text-caption text-text-tertiary">{formatRelativeTime(u.created_at)}</p>
                </div>
                {u.is_admin && <span className="rounded-full bg-green-500/10 px-2 py-0.5 text-caption font-semibold text-green-700">Admin</span>}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
