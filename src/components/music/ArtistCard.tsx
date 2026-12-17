/**
 * Artist Card Component
 */

import { UserCheck, UserPlus } from 'lucide-react'
import { MediaCard } from './cards'
import { fetchArtistTopTracks } from '@/services/music/catalog'
import { useFollowArtist } from '@/hooks/useLibrary'
import type { Artist } from '@/types/music'

export function ArtistCard({ artist }: { artist: Artist }) {
  const follow = useFollowArtist(artist.id)

  return (
    <MediaCard
      round
      href={`/artist/${artist.id}`}
      title={artist.name}
      image={artist.imageUrl}
      songs={() => fetchArtistTopTracks(artist.id, 50)}
      extraItems={[{ label: follow.isOn ? 'Unfollow' : 'Follow', icon: follow.isOn ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />, onClick: follow.toggle }]}
    >
      {follow.isOn ? 'Following' : 'Artist'}
    </MediaCard>
  )
}
