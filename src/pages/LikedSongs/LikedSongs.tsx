/**
 * Liked Songs Page
 */

import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Play, Shuffle } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { TrackList } from '@/components/music/TrackList'
import { Empty, Loading } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { fetchLikedSongs } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import { shuffled } from '@/utils/actions'

export function LikedSongs() {
  const userId = useAuthStore((s) => s.user?.id)
  const { playAll } = useQueue()
  const { data: songs, isLoading } = useQuery({ queryKey: ['liked-songs', userId], queryFn: () => fetchLikedSongs(userId!), enabled: !!userId })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-heading-lg text-text-primary">Liked Songs</h1>
          <p className="text-body-sm text-text-secondary">{songs?.length ?? 0} {songs?.length === 1 ? 'song' : 'songs'}</p>
        </div>
        {!!songs?.length && (
          <div className="flex gap-2">
            <Button onClick={() => playAll(songs)}><Play className="h-5 w-5" /> Play</Button>
            <Button variant="secondary" onClick={() => playAll(shuffled(songs))}><Shuffle className="h-5 w-5" /> Shuffle</Button>
          </div>
        )}
      </div>
      {isLoading ? <Loading /> : songs?.length ? <TrackList tracks={songs} showAlbum /> : (
        <Empty title="No liked songs yet" hint="Press the heart on any song."><Link to="/explore" className="text-brand-green">Explore music</Link></Empty>
      )}
    </div>
  )
}
