/**
 * Album Card Component
 */

import { Link, useNavigate } from 'react-router-dom'
import { Disc, User } from 'lucide-react'
import { MediaCard } from './cards'
import { fetchAlbumTracks } from '@/services/music/catalog'
import { useSaveAlbum } from '@/hooks/useLibrary'
import type { Album } from '@/types/music'

export function AlbumCard({ album }: { album: Album }) {
  const navigate = useNavigate()
  const saved = useSaveAlbum(album.id)

  return (
    <MediaCard
      href={`/album/${album.id}`}
      title={album.title}
      image={album.artworkUrl}
      songs={() => fetchAlbumTracks(album.id)}
      extraItems={[
        { label: saved.isOn ? 'Remove from library' : 'Save to library', icon: <Disc className="h-4 w-4" />, onClick: saved.toggle },
        ...(album.artist ? [{ label: 'Go to artist', icon: <User className="h-4 w-4" />, onClick: () => navigate(`/artist/${album.artistId}`) }] : []),
      ]}
    >
      {album.releaseDate && <span>{new Date(album.releaseDate).getFullYear()}</span>}
      {album.releaseDate && album.artist && ' • '}
      {album.artist && <Link to={`/artist/${album.artist.id}`} className="hover:underline">{album.artist.name}</Link>}
    </MediaCard>
  )
}
