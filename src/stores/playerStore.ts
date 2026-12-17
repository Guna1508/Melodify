/**
 * Player Store (Zustand)
 * Global audio player state management
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Song, QueueItem, RepeatMode } from '@/types/music'

// Pausing while a song is still loading rejects play(); that is not a failure
const reportPlayError = (error: Error) => error.name !== 'AbortError' && console.error(error)

interface PlayerState {
  // Current track
  currentTrack: Song | null
  currentQueueItem: QueueItem | null

  // Queue
  queue: QueueItem[]
  queueIndex: number

  // Playback state
  isPlaying: boolean
  volume: number
  isMuted: boolean
  previousVolume: number

  // Progress
  progress: number
  duration: number

  // Playback modes
  repeatMode: RepeatMode
  shuffle: boolean
  playbackRate: number

  audioElement: HTMLAudioElement | null

  // Persistence fields (not part of state, just for storage)
  currentTrackProgress?: number

  // Actions
  setAudioElement: (audio: HTMLAudioElement) => void
  setCurrentTrack: (track: Song | null, queue?: QueueItem[], index?: number) => void
  setQueue: (queue: QueueItem[], index?: number) => void
  addToQueue: (track: Song) => void
  addToQueueNext: (track: Song) => void
  removeFromQueue: (queueId: string) => void
  clearQueue: () => void
  reorderQueue: (fromIndex: number, toIndex: number) => void

  play: () => void
  pause: () => void
  togglePlay: () => void
  next: () => void
  previous: () => void
  seek: (time: number) => void
  seekForward: (seconds?: number) => void
  seekBackward: (seconds?: number) => void

  setVolume: (volume: number) => void
  toggleMute: () => void
  setRepeatMode: (mode: RepeatMode) => void
  toggleShuffle: () => void
  setPlaybackRate: (rate: number) => void

  setProgress: (progress: number) => void
  setDuration: (duration: number) => void

  // Queue navigation
  playQueueIndex: (index: number) => void
  playNext: () => void
  playPrevious: () => void

  // Persistence
  restoreQueue: () => Promise<void>
}

const STORAGE_KEY = 'melodify_player_state'

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentTrack: null,
      currentQueueItem: null,
      queue: [],
      queueIndex: -1,
      isPlaying: false,
      volume: 0.7,
      isMuted: false,
      previousVolume: 0.7,
      progress: 0,
      duration: 0,
      repeatMode: 'off',
      shuffle: false,
      playbackRate: 1,
      audioElement: null,

      // Actions
      setAudioElement: (audio) => {
        set({ audioElement: audio })
      },

      setCurrentTrack: (track, queue, index) => {
        const { audioElement } = get()
        if (audioElement && track) {
          audioElement.src = track.audioUrl
          audioElement.load()
        }

        set({
          currentTrack: track,
          currentQueueItem: track
            ? { ...track, queueId: `queue_${Date.now()}_${Math.random().toString(36).slice(2)}`, addedAt: Date.now() }
            : null,
          queue: queue || (track ? [{ ...track, queueId: `queue_${Date.now()}_${Math.random().toString(36).slice(2)}`, addedAt: Date.now() }] : []),
          queueIndex: index ?? (track ? 0 : -1),
          progress: 0,
          duration: 0,
        })
      },

      setQueue: (queue, index = 0) => {
        const track = queue[index]
        const { audioElement } = get()
        if (audioElement && track) {
          audioElement.src = track.audioUrl
          audioElement.load()
        }

        set({
          queue,
          queueIndex: index,
          currentTrack: track || null,
          currentQueueItem: track
            ? { ...track, queueId: `queue_${Date.now()}_${Math.random().toString(36).slice(2)}`, addedAt: Date.now() }
            : null,
          progress: 0,
          duration: 0,
        })
      },

      addToQueue: (track) => {
        const queueItem: QueueItem = {
          ...track,
          queueId: `queue_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          addedAt: Date.now(),
        }
        set((state) => ({ queue: [...state.queue, queueItem] }))
      },

      addToQueueNext: (track) => {
        const queueItem: QueueItem = {
          ...track,
          queueId: `queue_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          addedAt: Date.now(),
        }
        set((state) => {
          const newQueue = [...state.queue]
          newQueue.splice(state.queueIndex + 1, 0, queueItem)
          return { queue: newQueue }
        })
      },

      removeFromQueue: (queueId) => {
        const { queue, queueIndex, isPlaying } = get()
        const index = queue.findIndex((item) => item.queueId === queueId)
        if (index === -1) return
        const newQueue = queue.filter((item) => item.queueId !== queueId)
        if (newQueue.length === 0) return get().clearQueue()
        if (index !== queueIndex) {
          set({ queue: newQueue, queueIndex: index < queueIndex ? queueIndex - 1 : queueIndex })
          return
        }
        // The playing song was removed: load the one that took its place
        set({ queue: newQueue })
        get().playQueueIndex(Math.min(index, newQueue.length - 1))
        if (!isPlaying) get().pause()
      },

      clearQueue: () => {
        const { audioElement } = get()
        if (audioElement) {
          audioElement.pause()
          audioElement.removeAttribute('src')
          audioElement.load()
        }
        set({
          queue: [],
          queueIndex: -1,
          currentTrack: null,
          currentQueueItem: null,
          isPlaying: false,
          progress: 0,
          duration: 0,
        })
      },

      reorderQueue: (fromIndex, toIndex) => {
        set((state) => {
          const newQueue = [...state.queue]
          const [removed] = newQueue.splice(fromIndex, 1)
          newQueue.splice(toIndex, 0, removed)

          let newIndex = state.queueIndex
          if (state.queueIndex === fromIndex) {
            newIndex = toIndex
          } else if (fromIndex < state.queueIndex && toIndex >= state.queueIndex) {
            newIndex = state.queueIndex - 1
          } else if (fromIndex > state.queueIndex && toIndex <= state.queueIndex) {
            newIndex = state.queueIndex + 1
          }

          return { queue: newQueue, queueIndex: newIndex }
        })
      },

      play: () => {
        const { audioElement } = get()
        if (audioElement) {
          audioElement.play().catch(reportPlayError)
          set({ isPlaying: true })
        }
      },

      pause: () => {
        const { audioElement } = get()
        if (audioElement) {
          audioElement.pause()
          set({ isPlaying: false })
        }
      },

      togglePlay: () => {
        const { isPlaying, audioElement, currentTrack } = get()
        if (audioElement) {
          if (!audioElement.getAttribute('src') && currentTrack) audioElement.src = currentTrack.audioUrl
          if (isPlaying) {
            audioElement.pause()
          } else {
            audioElement.play().catch(reportPlayError)
          }
          set({ isPlaying: !isPlaying })
        }
      },

      next: () => {
        const { queue, queueIndex, repeatMode, shuffle, audioElement } = get()
        if (queue.length === 0) return

        let nextIndex: number

        if (shuffle && queue.length > 1) {
          // Any song except the current one
          nextIndex = (queueIndex + 1 + Math.floor(Math.random() * (queue.length - 1))) % queue.length
        } else {
          nextIndex = queueIndex + 1
          if (nextIndex >= queue.length) {
            if (repeatMode === 'all') {
              nextIndex = 0
            } else {
              // End of queue: stop, but keep the last song in the player
              if (audioElement) {
                audioElement.pause()
                audioElement.currentTime = 0
              }
              set({ isPlaying: false, progress: 0 })
              return
            }
          }
        }

        get().playQueueIndex(nextIndex)
      },

      previous: () => {
        const { queue, queueIndex, progress, audioElement } = get()
        if (queue.length === 0) return

        // If progress > 3 seconds, restart current track
        if (progress > 3) {
          if (audioElement) {
            audioElement.currentTime = 0
          }
          set({ progress: 0 })
          return
        }

        let prevIndex = queueIndex - 1
        if (prevIndex < 0) {
          prevIndex = queue.length - 1
        }

        get().playQueueIndex(prevIndex)
      },

      seek: (time) => {
        const { audioElement, duration } = get()
        if (audioElement) {
          const clampedTime = Math.max(0, Math.min(time, duration))
          audioElement.currentTime = clampedTime
          set({ progress: clampedTime })
        }
      },

      seekForward: (seconds = 10) => {
        const { progress } = get()
        get().seek(progress + seconds)
      },

      seekBackward: (seconds = 10) => {
        const { progress } = get()
        get().seek(progress - seconds)
      },

      setVolume: (volume) => {
        const { audioElement } = get()
        const clampedVolume = Math.max(0, Math.min(1, volume))
        if (audioElement) {
          audioElement.volume = clampedVolume
        }
        set({ volume: clampedVolume, isMuted: clampedVolume === 0 })
      },

      toggleMute: () => {
        const { isMuted, volume, audioElement, previousVolume } = get()
        if (audioElement) {
          if (isMuted) {
            audioElement.volume = previousVolume
            set({ isMuted: false, volume: previousVolume })
          } else {
            audioElement.volume = 0
            set({ isMuted: true, previousVolume: volume, volume: 0 })
          }
        }
      },

      setRepeatMode: (mode) => set({ repeatMode: mode }),

      toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

      setPlaybackRate: (rate: number) => {
        const { audioElement } = get()
        const clampedRate = Math.max(0.5, Math.min(2, rate))
        if (audioElement) {
          audioElement.playbackRate = clampedRate
        }
        set({ playbackRate: clampedRate })
      },

      setProgress: (progress) => set({ progress }),

      setDuration: (duration) => set({ duration }),

      playQueueIndex: (index) => {
        const { queue, audioElement } = get()
        if (index < 0 || index >= queue.length) return

        const track = queue[index]
        if (audioElement && track) {
          audioElement.src = track.audioUrl
          audioElement.load()
          audioElement.play().catch(reportPlayError)
        }

        set({
          queueIndex: index,
          currentTrack: track,
          currentQueueItem: track,
          isPlaying: true,
          progress: 0,
          duration: 0,
        })
      },

      playNext: () => get().next(),

      playPrevious: () => get().previous(),

      // Put the saved song back in the audio element after a reload, paused where it was left
      restoreQueue: async () => {
        const { queue, queueIndex, currentTrackProgress, audioElement, playbackRate, volume, isMuted } = get()
        const track = queue[queueIndex]
        if (!audioElement || !track) return

        audioElement.volume = isMuted ? 0 : volume
        audioElement.playbackRate = playbackRate || 1
        audioElement.src = track.audioUrl
        const resumeAt = currentTrackProgress || 0
        if (resumeAt > 0) {
          audioElement.addEventListener('loadedmetadata', () => { audioElement.currentTime = resumeAt }, { once: true })
        }
        audioElement.load()
        set({ currentTrack: track, currentQueueItem: track, progress: resumeAt, duration: track.duration, isPlaying: false })
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        previousVolume: state.previousVolume,
        repeatMode: state.repeatMode,
        shuffle: state.shuffle,
        playbackRate: state.playbackRate,
        queue: state.queue.map((item) => ({
          id: item.id,
          title: item.title,
          artistId: item.artistId,
          albumId: item.albumId,
          cloudinaryPublicId: item.cloudinaryPublicId,
          audioUrl: item.audioUrl,
          artworkUrl: item.artworkUrl,
          duration: item.duration,
          genre: item.genre,
          source: item.source,
          isExplicit: item.isExplicit,
          artist: item.artist ? { id: item.artist.id, name: item.artist.name, imageUrl: item.artist.imageUrl } : undefined,
          album: item.album ? { id: item.album.id, title: item.album.title, artworkUrl: item.album.artworkUrl } : undefined,
          queueId: item.queueId,
          addedAt: item.addedAt,
        })),
        queueIndex: state.queueIndex,
        currentTrackProgress: state.progress,
      }),
    }
  )
)