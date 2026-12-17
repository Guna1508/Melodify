/**
 * Library: your playlists, saved albums and followed artists.
 * The tab is part of the address so the sidebar links can open it.
 */

import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { Button } from '@/components/common/Button'
import { AlbumCard } from '@/components/music/AlbumCard'
import { ArtistCard } from '@/components/music/ArtistCard'
import { PlaylistCard } from '@/components/music/PlaylistCard'
import { CardGrid, Empty, Loading } from '@/components/common/Section'
import { fetchFollowedArtists, fetchSavedAlbums, fetchUserPlaylists } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'

const TABS = [
  { id: 'playlists', label: 'Playlists', to: '/library' },
  { id: 'albums', label: 'Albums', to: '/library/albums' },
  { id: 'artists', label: 'Artists', to: '/library/artists' },
] as const

export function Library() {
  const { tab = 'playlists' } = useParams<{ tab?: string }>()
  const userId = useAuthStore((s) => s.user?.id)
  const openModal = useUIStore((s) => s.openModal)
  const [byName, setByName] = useState(false)
  const [filter, setFilter] = useState('')

  const playlists = useQuery({ queryKey: ['user-playlists', userId], queryFn: () => fetchUserPlaylists(userId!), enabled: !!userId })
  const albums = useQuery({ queryKey: ['saved-albums', userId], queryFn: () => fetchSavedAlbums(userId!), enabled: !!userId })
  const artists = useQuery({ queryKey: ['followed-artists', userId], queryFn: () => fetchFollowedArtists(userId!), enabled: !!userId })

  const sorted = <T,>(items: T[], name: (item: T) => string) => {
    const q = filter.trim().toLowerCase()
    const shown = q ? items.filter((i) => name(i).toLowerCase().includes(q)) : items
    return byName ? [...shown].sort((a, b) => name(a).localeCompare(name(b))) : shown
  }

  const content = () => {
    if (tab === 'albums') {
      if (albums.isLoading) return <Loading />
      if (!albums.data?.length) return <Empty title="No saved albums" hint="Save an album and it appears here."><Link to="/explore" className="text-brand-green">Explore albums</Link></Empty>
      const list = sorted(albums.data, (a) => a.title)
      return list.length ? <CardGrid>{list.map((a) => <AlbumCard key={a.id} album={a} />)}</CardGrid> : <Empty title={`No matches for "${filter}"`} />
    }
    if (tab === 'artists') {
      if (artists.isLoading) return <Loading />
      if (!artists.data?.length) return <Empty title="No followed artists" hint="Follow an artist and they appear here."><Link to="/explore" className="text-brand-green">Explore artists</Link></Empty>
      const list = sorted(artists.data, (a) => a.name)
      return list.length ? <CardGrid>{list.map((a) => <ArtistCard key={a.id} artist={a} />)}</CardGrid> : <Empty title={`No matches for "${filter}"`} />
    }
    if (playlists.isLoading) return <Loading />
    if (!playlists.data?.length) return <Empty title="No playlists yet" hint="Create one, then add songs from any song's menu."><Button onClick={() => openModal('playlist-form')}>Create playlist</Button></Empty>
    const list = sorted(playlists.data, (p) => p.name)
    return list.length ? <CardGrid>{list.map((p) => <PlaylistCard key={p.id} playlist={p} />)}</CardGrid> : <Empty title={`No matches for "${filter}"`} />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-heading-lg text-text-primary">Your library</h1>
        <Button size="sm" onClick={() => openModal('playlist-form')}><Plus className="h-4 w-4" /> Create playlist</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => (
          <Link key={t.id} to={t.to} aria-current={tab === t.id ? 'page' : undefined} className={cn('px-4 py-2 rounded-full text-body-sm font-medium', tab === t.id ? 'bg-brand-green text-surface-base' : 'bg-surface-overlay text-text-secondary hover:text-text-primary')}>
            {t.label}
          </Link>
        ))}
        <label className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" aria-hidden />
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter library" aria-label="Filter library" className="w-44 pl-9 pr-3 py-2 rounded-full bg-surface-overlay text-body-sm text-text-primary placeholder:text-text-tertiary outline-none focus:ring-2 focus:ring-brand-green" />
        </label>
        <Button variant="ghost" size="sm" onClick={() => setByName(!byName)}>Sort: {byName ? 'A–Z' : 'Recent'}</Button>
      </div>
      {content()}
    </div>
  )
}
