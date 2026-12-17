/**
 * Profile Page: yours at /profile, someone else's at /profile/:id
 */

import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Heart, ListMusic, Disc3, Users, Settings } from 'lucide-react'
import { Avatar } from '@/components/common/Avatar'
import { TrackList } from '@/components/music/TrackList'
import { PlaylistCard } from '@/components/music/PlaylistCard'
import { CardGrid, Empty, Loading, Section } from '@/components/common/Section'
import { fetchFollowedArtists, fetchLikedSongs, fetchRecentlyPlayed, fetchSavedAlbums, fetchUserPlaylists } from '@/services/music/catalog'
import { getProfile } from '@/services/supabase/database'
import { useAuthStore } from '@/stores/authStore'

export function Profile() {
  const userId = useAuthStore((s) => s.user?.id)
  const id = useParams<{ id?: string }>().id ?? userId
  const own = id === userId

  const profile = useQuery({ queryKey: ['profile', id], queryFn: () => getProfile(id!), enabled: !!id })
  const playlists = useQuery({ queryKey: ['user-playlists', id], queryFn: () => fetchUserPlaylists(id!), enabled: !!id })
  const liked = useQuery({ queryKey: ['liked-songs', userId], queryFn: () => fetchLikedSongs(userId!), enabled: own && !!userId })
  const followed = useQuery({ queryKey: ['followed-artists', userId], queryFn: () => fetchFollowedArtists(userId!), enabled: own && !!userId })

  const saved = useQuery({ queryKey: ['saved-albums', userId], queryFn: () => fetchSavedAlbums(userId!), enabled: own && !!userId })
  const recent = useQuery({ queryKey: ['recently-played', userId], queryFn: () => fetchRecentlyPlayed(userId!, 10), enabled: own && !!userId })

  if (profile.isLoading) return <Loading />
  if (!profile.data) return <Empty title="Profile not found" />

  const { username, full_name, bio, avatar_url, created_at } = profile.data
  const joined = created_at ? new Date(created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : null
  const shown = (playlists.data ?? []).filter((p) => own || p.isPublic)

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <Avatar src={avatar_url ?? undefined} name={full_name || username} className="w-36 h-36 flex-shrink-0" />
        <div className="min-w-0 text-center sm:text-left">
          <h1 className="text-heading-xl text-text-primary">{full_name || username}</h1>
          <p className="text-body-sm text-text-secondary">@{username}{joined && <span className="text-text-tertiary"> • Joined {joined}</span>}</p>
          {bio && <p className="text-body-md text-text-secondary mt-2 max-w-2xl">{bio}</p>}
          <p className="text-body-sm text-text-tertiary mt-2">
            {shown.length} {shown.length === 1 ? 'playlist' : 'playlists'}
            {own && (
              <>
                {' • '}<Link to="/liked-songs" className="hover:underline">{liked.data?.length ?? 0} liked</Link>
                {' • '}<Link to="/library/artists" className="hover:underline">{followed.data?.length ?? 0} following</Link>
              </>
            )}
          </p>
          {own && (
            <Link to="/settings" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-surface-overlay text-body-sm text-text-primary hover:bg-surface-highlight">
              <Settings className="h-4 w-4" /> Edit profile
            </Link>
          )}
        </div>
      </header>

      {own && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Liked songs', value: liked.data?.length ?? 0, icon: Heart, to: '/liked-songs' },
            { label: 'Playlists', value: playlists.data?.length ?? 0, icon: ListMusic, to: '/library' },
            { label: 'Saved albums', value: saved.data?.length ?? 0, icon: Disc3, to: '/library/albums' },
            { label: 'Following', value: followed.data?.length ?? 0, icon: Users, to: '/library/artists' },
          ].map(({ label, value, icon: Icon, to }) => (
            <Link key={label} to={to} className="flex items-center gap-3 p-4 rounded-lg bg-surface-overlay hover:bg-surface-highlight">
              <Icon className="h-5 w-5 text-brand-green" />
              <div><p className="text-heading-sm text-text-primary">{value}</p><p className="text-body-sm text-text-secondary">{label}</p></div>
            </Link>
          ))}
        </div>
      )}

      {own && !!recent.data?.length && (
        <Section title="Recently played" action={<Link to="/recently-played" className="text-body-sm text-text-secondary hover:underline">See all</Link>}>
          <TrackList tracks={recent.data.filter((s, i, all) => all.findIndex((o) => o.id === s.id) === i).slice(0, 5)} showAlbum />
        </Section>
      )}

      <Section title={own ? 'Your playlists' : 'Public playlists'}>
        {shown.length ? <CardGrid>{shown.map((p) => <PlaylistCard key={p.id} playlist={p} />)}</CardGrid> : <Empty title="No playlists yet" />}
      </Section>
    </div>
  )
}
