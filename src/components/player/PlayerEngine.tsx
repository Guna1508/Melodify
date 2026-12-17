/**
 * Owns the audio element for the whole listener app:
 * playback events, play counting, media keys and keyboard shortcuts.
 */

import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { usePlayerStore } from '@/stores/playerStore'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { fetchFeaturedSongs, toggleLike, trackPlay } from '@/services/music/catalog'
import { toast, toastError } from '@/utils/actions'

const player = () => usePlayerStore.getState()

/** Queue ran out: repeat, move on, or (with autoplay on) add more songs */
async function handleTrackEnd() {
  const { repeatMode, shuffle, queue, queueIndex, audioElement } = player()
  if (repeatMode === 'one' && audioElement) {
    audioElement.currentTime = 0
    audioElement.play().catch(console.error)
    return
  }
  const atEnd = !shuffle && queueIndex >= queue.length - 1
  if (atEnd && repeatMode === 'off' && useAuthStore.getState().settings?.autoplay !== false) {
    const queued = new Set(queue.map((s) => s.id))
    const more = (await fetchFeaturedSongs(50).catch(() => [])).filter((s) => !queued.has(s.id)).slice(0, 10)
    more.forEach((song) => player().addToQueue(song))
  }
  player().next()
}

export function PlayerEngine() {
  const queryClient = useQueryClient()
  const userId = useAuthStore((s) => s.user?.id)
  const currentTrack = usePlayerStore((s) => s.currentTrack)
  const isPlaying = usePlayerStore((s) => s.isPlaying)

  useEffect(() => {
    const audio = new Audio()
    audio.preload = 'metadata'
    let failures = 0

    const listeners: Record<string, () => void> = {
      timeupdate: () => player().setProgress(audio.currentTime),
      durationchange: () => Number.isFinite(audio.duration) && player().setDuration(audio.duration),
      ended: () => void handleTrackEnd(),
      play: () => usePlayerStore.setState({ isPlaying: true }),
      playing: () => { failures = 0 },
      pause: () => usePlayerStore.setState({ isPlaying: false }),
      error: () => {
        const { currentTrack, queue } = player()
        if (!audio.getAttribute('src') || !currentTrack) return
        toastError(`Could not play "${currentTrack.title}"`)(new Error('The audio file failed to load.'))
        usePlayerStore.setState({ isPlaying: false })
        // Skip ahead, but never loop forever over a queue of broken files
        if (++failures < queue.length) player().next()
      },
    }
    Object.entries(listeners).forEach(([name, fn]) => audio.addEventListener(name, fn))
    player().setAudioElement(audio)
    player().restoreQueue()

    return () => {
      Object.entries(listeners).forEach(([name, fn]) => audio.removeEventListener(name, fn))
      audio.pause()
      audio.removeAttribute('src')
    }
  }, [])

  // Count one play each time a new song starts
  const countedId = useRef<string | null>(null)
  useEffect(() => {
    if (!userId || !currentTrack || !isPlaying || countedId.current === currentTrack.id) return
    countedId.current = currentTrack.id
    trackPlay(userId, currentTrack.id)
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ['recently-played'] })
        queryClient.invalidateQueries({ queryKey: ['listening-history'] })
      })
      .catch(console.error)
  }, [currentTrack, isPlaying, userId, queryClient])

  // System media controls (lock screen, hardware keys)
  useEffect(() => {
    if (!('mediaSession' in navigator) || !currentTrack) return
    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentTrack.title,
      artist: currentTrack.artist?.name ?? '',
      album: currentTrack.album?.title ?? '',
      artwork: currentTrack.artworkUrl ? [{ src: currentTrack.artworkUrl }] : [],
    })
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => player().play()],
      ['pause', () => player().pause()],
      ['previoustrack', () => player().previous()],
      ['nexttrack', () => player().next()],
      ['seekbackward', () => player().seekBackward()],
      ['seekforward', () => player().seekForward()],
      ['seekto', (details) => details.seekTime !== undefined && player().seek(details.seekTime)],
    ]
    handlers.forEach(([action, handler]) => navigator.mediaSession.setActionHandler(action, handler))
    return () => handlers.forEach(([action]) => navigator.mediaSession.setActionHandler(action, null))
  }, [currentTrack])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || useUIStore.getState().modal.isOpen) return
      // Leave typing, and keys a focused control already handles, alone
      if ((event.target as HTMLElement).closest('input, textarea, select, button, a, [contenteditable], [role="slider"]')) return
      const state = player()
      if (!state.currentTrack) return
      const actions: Record<string, () => void> = {
        Space: state.togglePlay,
        ArrowRight: () => state.seekForward(),
        ArrowLeft: () => state.seekBackward(),
        KeyN: state.next,
        KeyP: state.previous,
        KeyM: state.toggleMute,
        KeyS: state.toggleShuffle,
        KeyR: () => state.setRepeatMode(state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off'),
        KeyL: () => {
          const { id, title } = state.currentTrack!
          if (!userId) return
          toggleLike(userId, id)
            .then((liked) => {
              queryClient.invalidateQueries({ queryKey: ['liked-songs'] })
              toast(liked ? 'Added to Liked Songs' : 'Removed from Liked Songs', title)
            })
            .catch(toastError('Could not update Liked Songs'))
        },
      }
      const action = actions[event.code]
      if (action) {
        event.preventDefault()
        action()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [userId, queryClient])

  return null
}
