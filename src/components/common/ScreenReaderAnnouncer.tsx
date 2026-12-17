/**
 * Screen Reader Announcer
 * Live region for announcing dynamic content changes
 */

import { useEffect } from 'react'

interface AnnouncerProps {
  message: string
  priority?: 'polite' | 'assertive'
}

export function ScreenReaderAnnouncer({ message, priority = 'polite' }: AnnouncerProps) {
  useEffect(() => {
    const announcer = document.createElement('div')
    announcer.setAttribute('role', priority === 'assertive' ? 'alert' : 'status')
    announcer.setAttribute('aria-live', priority)
    announcer.setAttribute('aria-atomic', 'true')
    announcer.className = 'sr-only'
    announcer.textContent = message
    document.body.appendChild(announcer)

    // Remove after announcement
    setTimeout(() => {
      document.body.removeChild(announcer)
    }, 1000)

    return () => {
      if (document.body.contains(announcer)) {
        document.body.removeChild(announcer)
      }
    }
  }, [message, priority])

  return null
}

/**
 * Hook for announcing messages to screen readers
 */
export function useScreenReaderAnnouncer() {
  const announce = (message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.createElement('div')
    announcer.setAttribute('role', priority === 'assertive' ? 'alert' : 'status')
    announcer.setAttribute('aria-live', priority)
    announcer.setAttribute('aria-atomic', 'true')
    announcer.className = 'sr-only'
    announcer.textContent = message
    document.body.appendChild(announcer)

    setTimeout(() => {
      if (document.body.contains(announcer)) {
        document.body.removeChild(announcer)
      }
    }, 1000)
  }

  return { announce }
}

/**
 * Predefined announcements for common player actions
 */
export const announcements = {
  trackChanged: (title: string, artist: string) =>
    `Now playing: ${title} by ${artist}`,

  playbackStarted: () => 'Playback started',

  playbackPaused: () => 'Playback paused',

  trackSeeked: (time: string) => `Seeked to ${time}`,

  volumeChanged: (volume: number) => `Volume set to ${Math.round(volume * 100)} percent`,

  muted: () => 'Audio muted',

  unmuted: () => 'Audio unmuted',

  addedToQueue: (title: string) => `Added ${title} to queue`,

  removedFromQueue: (title: string) => `Removed ${title} from queue`,

  queueCleared: () => 'Queue cleared',

  nextTrack: () => 'Playing next track',

  previousTrack: () => 'Playing previous track',

  repeatModeChanged: (mode: string) => `Repeat mode set to ${mode}`,

  shuffleToggled: (enabled: boolean) => enabled ? 'Shuffle enabled' : 'Shuffle disabled',

  liked: (title: string) => `Liked ${title}`,

  unliked: (title: string) => `Unliked ${title}`,

  addedToPlaylist: (title: string, playlistName: string) => `Added ${title} to ${playlistName}`,

  error: (message: string) => `Error: ${message}`,

  sleepTimerSet: (minutes: number) => `Sleep timer set for ${minutes} minutes`,

  sleepTimerCleared: () => 'Sleep timer cleared',
}