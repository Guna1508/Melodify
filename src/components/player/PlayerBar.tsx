/**
 * Player Bar Component
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ListMusic, ListPlus, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { usePlayerStore } from '@/stores/playerStore'
import { useUIStore } from '@/stores/uiStore'
import { useLike } from '@/hooks/useLike'
import { Avatar } from '@/components/common/Avatar'
import { Button } from '@/components/common/Button'
import { ProgressBar } from './ProgressBar'
import { VolumeControl } from './VolumeControl'
import { QueuePanel } from './QueuePanel'

export function PlayerBar() {
  const { currentTrack, isPlaying, progress, duration, repeatMode, shuffle, togglePlay, next, previous, seek, setRepeatMode, toggleShuffle } = usePlayerStore()
  const openModal = useUIStore((s) => s.openModal)
  const like = useLike(currentTrack?.id)
  const [showQueue, setShowQueue] = useState(false)

  if (!currentTrack) return null

  const RepeatIcon = repeatMode === 'one' ? Repeat1 : Repeat

  return (
    <>
      {showQueue && <QueuePanel onClose={() => setShowQueue(false)} />}
      <div
        className="fixed left-0 right-0 bottom-16 lg:bottom-0 z-fixed lg:h-[90px] bg-surface-elevated/95 backdrop-blur-xl border-t border-border-subtle shadow-elevation-4"
        role="region"
        aria-label="Music player"
      >
        <div className="h-full grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[1fr_1.4fr_1fr] items-center gap-x-3 px-3 py-2">
          {/* Track info */}
          <div className="flex items-center gap-3 min-w-0">
            <Link to={currentTrack.album ? `/album/${currentTrack.album.id}` : `/artist/${currentTrack.artistId}`} aria-label="Open this song's album">
              <Avatar src={currentTrack.artworkUrl} alt="" name={currentTrack.title} size="lg" shape="square" />
            </Link>
            <div className="min-w-0">
              <p className="font-medium text-text-primary truncate">{currentTrack.title}</p>
              <Link to={`/artist/${currentTrack.artistId}`} className="block text-body-sm text-text-secondary truncate hover:underline">
                {currentTrack.artist?.name || 'Unknown Artist'}
              </Link>
            </div>
            <div className="hidden sm:flex items-center">
              <Button variant="icon" size="sm" onClick={like.toggle} aria-label={like.isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs'} aria-pressed={like.isLiked}>
                <Heart className={cn('h-5 w-5', like.isLiked && 'fill-current text-brand-green')} />
              </Button>
              <Button variant="icon" size="sm" onClick={() => openModal('add-to-playlist', { songId: currentTrack.id })} aria-label="Add to playlist">
                <ListPlus className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Controls */}
          <div className="contents lg:flex lg:flex-col lg:items-center lg:gap-1">
            <div className="flex items-center gap-1 sm:gap-3">
              <Button variant="icon" size="sm" onClick={toggleShuffle} className={cn('hidden sm:inline-flex', shuffle && 'text-brand-green')} aria-label="Shuffle" aria-pressed={shuffle}>
                <Shuffle className="h-5 w-5" />
              </Button>
              <Button variant="icon" size="sm" onClick={previous} aria-label="Previous"><SkipBack className="h-5 w-5" /></Button>
              <Button variant="primary" size="sm" onClick={togglePlay} aria-label={isPlaying ? 'Pause' : 'Play'} className="h-10 w-10 !px-0">
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
              </Button>
              <Button variant="icon" size="sm" onClick={next} aria-label="Next"><SkipForward className="h-5 w-5" /></Button>
              <Button
                variant="icon"
                size="sm"
                onClick={() => setRepeatMode(repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off')}
                className={cn('hidden sm:inline-flex', repeatMode !== 'off' && 'text-brand-green')}
                aria-label={`Repeat: ${repeatMode}`}
                aria-pressed={repeatMode !== 'off'}
              >
                <RepeatIcon className="h-5 w-5" />
              </Button>
              <Button variant="icon" size="sm" onClick={() => setShowQueue(!showQueue)} className={cn('lg:hidden', showQueue && 'text-brand-green')} aria-label="Queue" aria-pressed={showQueue}>
                <ListMusic className="h-5 w-5" />
              </Button>
            </div>
            <ProgressBar progress={progress} duration={duration} onSeek={seek} className="col-span-2 w-full max-w-lg" />
          </div>

          {/* Extras */}
          <div className="hidden lg:flex items-center justify-end gap-2">
            <Button variant="icon" size="sm" onClick={() => setShowQueue(!showQueue)} className={cn(showQueue && 'text-brand-green')} aria-label="Queue" aria-pressed={showQueue}>
              <ListMusic className="h-5 w-5" />
            </Button>
            <VolumeControl />
          </div>
        </div>
      </div>
    </>
  )
}
