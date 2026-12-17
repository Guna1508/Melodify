/**
 * Playlist Card Component
 */

import { MediaCard } from './cards'
import { fetchPlaylistTracks } from '@/services/music/catalog'
import type { Playlist } from '@/types/music'

export function PlaylistCard({ playlist }: { playlist: Playlist }) {
  return (
    <MediaCard href={`/playlist/${playlist.id}`} title={playlist.name} image={playlist.artworkUrl} songs={() => fetchPlaylistTracks(playlist.id)}>
      {playlist.songCount ?? 0} {playlist.songCount === 1 ? 'song' : 'songs'}
      {!playlist.isPublic && ' • Private'}
    </MediaCard>
  )
}
