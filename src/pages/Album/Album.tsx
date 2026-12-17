/**
 * Album Page
 */

import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Check, Play, Plus, Share2, Shuffle } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { TrackList } from '@/components/music/TrackList'
import { Empty, Loading } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { useSaveAlbum } from '@/hooks/useLibrary'
import { fetchAlbum, fetchAlbumTracks } from '@/services/music/catalog'
import { formatDuration } from '@/utils/formatters'
import { share, shuffled } from '@/utils/actions'

export function Album() {
  const { id } = useParams<{ id: string }>()
  const { playAll } = useQueue()
  const saved = useSaveAlbum(id)
  const album = useQuery({ queryKey: ['album', id], queryFn: () => fetchAlbum(id!), enabled: !!id })
  const tracks = useQuery({ queryKey: ['album-tracks', id], queryFn: () => fetchAlbumTracks(id!), enabled: !!id })

  if (album.isLoading) return <Loading />
  if (!album.data) return <Empty title="Album not found" hint="It may have been removed."><Link to="/explore" className="text-brand-green">Explore music</Link></Empty>

  const songs = tracks.data ?? []
  const { title, artworkUrl, artist, artistId, releaseDate, description } = album.data

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        <Avatar src={artworkUrl} alt={title} name={title} shape="square" className="w-52 h-52 flex-shrink-0 shadow-elevation-3" />
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-caption text-text-tertiary uppercase">Album</p>
          <h1 className="text-heading-xl text-text-primary">{title}</h1>
          <p className="text-body-sm text-text-secondary mt-1">
            {artist && <Link to={`/artist/${artistId}`} className="font-medium hover:underline">{artist.name}</Link>}
            {releaseDate && ` • ${new Date(releaseDate).getFullYear()}`}
            {` • ${songs.length} ${songs.length === 1 ? 'song' : 'songs'}, ${formatDuration(songs.reduce((sum, t) => sum + t.duration, 0))}`}
          </p>
          {description && <p className="text-body-sm text-text-tertiary mt-2 max-w-2xl">{description}</p>}
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
            <Button onClick={() => playAll(songs)} disabled={!songs.length}><Play className="h-5 w-5" /> Play</Button>
            <Button variant="secondary" onClick={() => playAll(shuffled(songs))} disabled={!songs.length}><Shuffle className="h-5 w-5" /> Shuffle</Button>
            <Button variant="secondary" onClick={saved.toggle} loading={saved.isPending} aria-pressed={saved.isOn}>
              {saved.isOn ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />} {saved.isOn ? 'Saved' : 'Save'}
            </Button>
            <Button variant="ghost" onClick={() => share(title, `/album/${id}`)}><Share2 className="h-5 w-5" /> Share</Button>
          </div>
        </div>
      </header>
      {tracks.isLoading ? <Loading /> : songs.length ? <TrackList tracks={songs} showArtist={false} /> : <Empty title="No tracks yet" />}
    </div>
  )
}
