/**
 * The "..." menu shown for a song, the same everywhere
 */

import { useNavigate } from 'react-router-dom'
import { Disc, Heart, ListMusic, ListPlus, Pause, Play, Share2, SkipForward, User } from 'lucide-react'
import { useQueue } from '@/hooks/useQueue'
import { useLike } from '@/hooks/useLike'
import { usePlayerStore } from '@/stores/playerStore'
import { useUIStore } from '@/stores/uiStore'
import { share, toast } from '@/utils/actions'
import type { DropdownItem } from '@/types/ui'
import type { Song } from '@/types/music'

export function useSongMenu(song: Song, onPlay: () => void) {
  const navigate = useNavigate()
  const { playTrackNext, playTrackLater } = useQueue()
  const like = useLike(song.id)
  const isPlaying = usePlayerStore((s) => s.isPlaying && s.currentTrack?.id === song.id)
  const openModal = useUIStore((s) => s.openModal)
  const icon = 'h-4 w-4'

  const items: DropdownItem[] = [
    { label: isPlaying ? 'Pause' : 'Play', icon: isPlaying ? <Pause className={icon} /> : <Play className={icon} />, onClick: onPlay },
    { label: 'Play next', icon: <SkipForward className={icon} />, onClick: () => { playTrackNext(song); toast('Playing next', song.title) } },
    { label: 'Add to queue', icon: <ListMusic className={icon} />, onClick: () => { playTrackLater(song); toast('Added to queue', song.title) } },
    { label: like.isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs', icon: <Heart className={icon} />, onClick: like.toggle },
    { label: 'Add to playlist', icon: <ListPlus className={icon} />, onClick: () => openModal('add-to-playlist', { songId: song.id }) },
    ...(song.artist ? [{ label: 'Go to artist', icon: <User className={icon} />, onClick: () => navigate(`/artist/${song.artist!.id}`) }] : []),
    ...(song.album ? [{ label: 'Go to album', icon: <Disc className={icon} />, onClick: () => navigate(`/album/${song.album!.id}`) }] : []),
    { label: 'Share', icon: <Share2 className={icon} />, onClick: () => share(song.title, song.album ? `/album/${song.album.id}` : `/artist/${song.artistId}`) },
  ]

  return { items, like, isPlaying }
}
