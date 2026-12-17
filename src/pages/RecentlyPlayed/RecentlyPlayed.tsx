/**
 * Recently Played Page
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/common/Button'
import { ConfirmModal } from '@/components/common/Modal'
import { TrackList } from '@/components/music/TrackList'
import { AlbumCard } from '@/components/music/AlbumCard'
import { ArtistCard } from '@/components/music/ArtistCard'
import { CardGrid, Empty, Loading, Section } from '@/components/common/Section'
import { clearRecentlyPlayed, fetchRecentlyPlayed } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import { toast, toastError } from '@/utils/actions'
import type { Album, Artist } from '@/types/music'

export function RecentlyPlayed() {
  const userId = useAuthStore((s) => s.user?.id)
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = useState(false)
  const { data, isLoading } = useQuery({ queryKey: ['recently-played', userId], queryFn: () => fetchRecentlyPlayed(userId!, 50), enabled: !!userId })

  // Each song, album and artist once, newest first
  const once = <T extends { id: string }>(items: (T | undefined)[]) =>
    items.filter((x): x is T => !!x).filter((x, i, all) => all.findIndex((o) => o.id === x.id) === i)
  const songs = once(data ?? [])
  const albums = once<Album>(songs.map((s) => s.album && { ...s.album, artist: s.artist })).slice(0, 12)
  const artists = once<Artist>(songs.map((s) => s.artist)).slice(0, 12)

  const clear = async () => {
    try {
      await clearRecentlyPlayed(userId!)
      await queryClient.invalidateQueries({ queryKey: ['recently-played'] })
      toast('Listening history cleared')
    } catch (error) {
      toastError('Could not clear history')(error)
    }
    setConfirming(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-heading-lg text-text-primary">Recently Played</h1>
        {songs.length > 0 && <Button variant="secondary" size="sm" onClick={() => setConfirming(true)}>Clear history</Button>}
      </div>

      {isLoading ? <Loading /> : songs.length === 0 ? (
        <Empty title="Nothing played yet" hint="Songs you play show up here."><Link to="/explore" className="text-brand-green">Explore music</Link></Empty>
      ) : (
        <>
          <Section title="Songs"><TrackList tracks={songs} showAlbum /></Section>
          {albums.length > 0 && <Section title="Albums"><CardGrid>{albums.map((a) => <AlbumCard key={a.id} album={a} />)}</CardGrid></Section>}
          {artists.length > 0 && <Section title="Artists"><CardGrid>{artists.map((a) => <ArtistCard key={a.id} artist={a} />)}</CardGrid></Section>}
        </>
      )}

      <ConfirmModal isOpen={confirming} onClose={() => setConfirming(false)} title="Clear history" message="Remove all of your listening history? This cannot be undone." confirmLabel="Clear" variant="danger" onConfirm={clear} />
    </div>
  )
}
