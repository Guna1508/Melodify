/**
 * Track List Component
 */

import { SongRow } from './SongRow'
import type { Song } from '@/types/music'
import type { DropdownItem } from '@/types/ui'

interface TrackListProps {
  tracks: Song[]
  showArtist?: boolean
  showAlbum?: boolean
  showPlays?: boolean
  onPlayTrack?: (track: Song) => void
  extraItems?: (track: Song, index: number) => DropdownItem[]
}

export function TrackList({ tracks, onPlayTrack, extraItems, ...rowProps }: TrackListProps) {
  return (
    <div className="space-y-1" role="list" aria-label="Track list">
      {tracks.map((track, index) => (
        <SongRow key={track.id} song={track} index={index} onPlay={onPlayTrack} extraItems={extraItems?.(track, index)} {...rowProps} />
      ))}
    </div>
  )
}
