/**
 * Queue actions used by song lists and cards
 */

import { useCallback } from 'react'
import { usePlayerStore } from '@/stores/playerStore'
import type { Song, QueueItem } from '@/types/music'

const state = () => usePlayerStore.getState()

export function useQueue() {
  const currentTrack = usePlayerStore((s) => s.currentTrack)
  const isCurrentTrack = useCallback((track: Song) => currentTrack?.id === track.id, [currentTrack])

  /** Play a song straight away; pressing it again pauses or resumes */
  const playNow = useCallback((track: Song) => {
    if (state().currentTrack?.id === track.id) return state().togglePlay()
    let index = state().queue.findIndex((item) => item.id === track.id)
    if (index === -1) {
      state().addToQueue(track)
      index = state().queue.length - 1
    }
    state().playQueueIndex(index)
  }, [])

  /** Replace the queue with a list of songs and start at the first */
  const playAll = useCallback((tracks: Song[]) => {
    if (tracks.length === 0) return
    const addedAt = Date.now()
    state().setQueue(tracks.map((t, i): QueueItem => ({ ...t, queueId: `queue_${addedAt}_${i}`, addedAt })), 0)
    state().play()
  }, [])

  /** Put a song right after the one playing, moving it there if already queued */
  const playTrackNext = useCallback((track: Song) => {
    const { queue, queueIndex } = state()
    const index = queue.findIndex((item) => item.id === track.id)
    if (index === queueIndex && index !== -1) return
    if (index !== -1) state().reorderQueue(index, index < queueIndex ? queueIndex : queueIndex + 1)
    else state().addToQueueNext(track)
  }, [])

  const playTrackLater = useCallback((track: Song) => {
    if (!state().queue.some((item) => item.id === track.id)) state().addToQueue(track)
  }, [])

  return { playNow, playAll, playTrackNext, playNextTrack: playTrackNext, playTrackLater, isCurrentTrack }
}
