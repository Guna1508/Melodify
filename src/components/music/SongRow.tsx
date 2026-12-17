/**
 * Song Row Component
 */

import { Link } from 'react-router-dom'
import { Heart, MoreHorizontal, Pause, Play } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { formatDuration } from '@/utils/formatters'
import { useQueue } from '@/hooks/useQueue'
import { useSongMenu } from '@/hooks/useSongMenu'
import { Avatar } from '@/components/common/Avatar'
import { Button } from '@/components/common/Button'
import { Dropdown } from '@/components/common/Dropdown'
import type { DropdownItem } from '@/types/ui'
import type { Song } from '@/types/music'

export interface SongRowProps {
  song: Song
  index?: number
  showArtist?: boolean
  showAlbum?: boolean
  showPlays?: boolean
  onPlay?: (song: Song) => void
  /** Menu entries that only make sense where the row is shown */
  extraItems?: DropdownItem[]
}

export function SongRow({ song, index, showArtist = true, showAlbum = false, showPlays = false, onPlay, extraItems = [] }: SongRowProps) {
  const { playNow, isCurrentTrack } = useQueue()
  const play = () => (onPlay ?? playNow)(song)
  const { items, like, isPlaying } = useSongMenu(song, play)
  const isCurrent = isCurrentTrack(song)

  return (
    <div
      role="listitem"
      onDoubleClick={play}
      className={cn('group flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-surface-overlay', isCurrent && 'bg-brand-green/10')}
    >
      <div className="relative flex items-center justify-center w-8 h-8 flex-shrink-0">
        {index !== undefined && (
          <span className={cn('text-body-sm group-hover:opacity-0', isCurrent ? 'text-brand-green font-semibold' : 'text-text-tertiary')}>{index + 1}</span>
        )}
        <button
          type="button"
          onClick={play}
          aria-label={`${isPlaying ? 'Pause' : 'Play'} ${song.title}`}
          className={cn('absolute inset-0 flex items-center justify-center rounded-full text-text-primary', index !== undefined && 'opacity-0 group-hover:opacity-100 focus:opacity-100')}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>
      </div>

      <Avatar src={song.artworkUrl || song.album?.artworkUrl} alt="" name={song.title} size="md" shape="square" className="flex-shrink-0" />

      <div className="flex-1 min-w-0">
        <p className={cn('font-medium truncate', isCurrent ? 'text-brand-green' : 'text-text-primary')}>
          {song.title}
          {song.isExplicit && <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-surface-highlight rounded text-text-secondary">E</span>}
        </p>
        <p className="text-body-sm text-text-secondary truncate">
          {showArtist && song.artist && (
            <Link to={`/artist/${song.artist.id}`} className="hover:text-brand-green">{song.artist.name}</Link>
          )}
          {showAlbum && song.album && (
            <span className="hidden sm:inline">
              {showArtist && song.artist && ' • '}
              <Link to={`/album/${song.album.id}`} className="hover:text-brand-green">{song.album.title}</Link>
            </span>
          )}
        </p>
      </div>

      {showPlays && <span className="hidden lg:block w-24 text-right text-body-sm text-text-tertiary">{(song.playCount ?? 0).toLocaleString()} {song.playCount === 1 ? 'play' : 'plays'}</span>}

      <Button
        variant="icon"
        size="sm"
        onClick={like.toggle}
        aria-label={like.isLiked ? `Remove ${song.title} from Liked Songs` : `Add ${song.title} to Liked Songs`}
        aria-pressed={like.isLiked}
        className={cn('hidden sm:inline-flex', !like.isLiked && 'sm:opacity-0 group-hover:opacity-100 focus:opacity-100')}
      >
        <Heart className={cn('h-4 w-4', like.isLiked && 'fill-current text-brand-green')} />
      </Button>

      <span className="w-12 text-right text-body-sm text-text-tertiary tabular-nums">{formatDuration(song.duration)}</span>

      <Dropdown
        trigger={
          <Button variant="icon" size="sm" aria-label={`More options for ${song.title}`} className="text-text-tertiary hover:text-text-primary">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        }
        items={[...items, ...extraItems]}
        align="end"
      />
    </div>
  )
}
