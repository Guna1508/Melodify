/**
 * Supabase Realtime Subscriptions
 */

import { getSupabaseBrowserClient } from './client'
import type { RealtimeChannel } from '@supabase/supabase-js'

// Type for postgres_changes payload
interface PostgresChangesPayload<T = Record<string, unknown>> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE' | 'TRUNCATE'
  new: T | null
  old: T | null
}

const supabase = getSupabaseBrowserClient()

export interface ListeningActivityPayload {
  user_id: string
  song_id: string
  action: 'play' | 'pause' | 'seek' | 'end'
  timestamp: string
  progress?: number
}

export interface PlaylistUpdatePayload {
  playlist_id: string
  action: 'song_added' | 'song_removed' | 'reordered' | 'updated' | 'deleted'
  song_id?: string
  position?: number
}

export function subscribeToListeningActivity(
  userId: string,
  callback: (payload: ListeningActivityPayload) => void
): RealtimeChannel {
  return supabase
    .channel(`listening-activity:${userId}`)
    .on(
      'broadcast',
      { event: 'listening-activity' },
      (payload: { payload: ListeningActivityPayload }) => callback(payload.payload)
    )
    .subscribe()
}

export function subscribeToPlaylistUpdates(
  playlistId: string,
  callback: (payload: PlaylistUpdatePayload) => void
): RealtimeChannel {
  return supabase
    .channel(`playlist-updates:${playlistId}`)
    .on(
      'postgres_changes' as any,
      { event: '*', schema: 'public', table: 'playlist_songs', filter: `playlist_id=eq.${playlistId}` },
      (payload: PostgresChangesPayload<{ song_id: string; position: number }>) => {
        const actionMap: Record<string, PlaylistUpdatePayload['action']> = {
          INSERT: 'song_added',
          DELETE: 'song_removed',
          UPDATE: 'reordered',
        }
        callback({
          playlist_id: playlistId,
          action: actionMap[payload.eventType] || 'updated',
          song_id: payload.new?.song_id || payload.old?.song_id,
          position: payload.new?.position,
        })
      }
    )
    .subscribe()
}

export function subscribeToUserPlaylists(
  userId: string,
  callback: (payload: { playlist_id: string; action: string }) => void
): RealtimeChannel {
  return supabase
    .channel(`user-playlists:${userId}`)
    .on(
      'postgres_changes' as any,
      { event: '*', schema: 'public', table: 'playlists', filter: `user_id=eq.${userId}` },
      (payload: PostgresChangesPayload<{ id: string }>) => {
        const actionMap: Record<string, string> = {
          INSERT: 'created',
          DELETE: 'deleted',
          UPDATE: 'updated',
        }
        const playlistId = payload.new?.id || payload.old?.id
        if (playlistId) {
          callback({
            playlist_id: playlistId,
            action: actionMap[payload.eventType] || 'updated',
          })
        }
      }
    )
    .subscribe()
}

export function broadcastListeningActivity(activity: ListeningActivityPayload): void {
  supabase
    .channel(`listening-activity:${activity.user_id}`)
    .send({
      type: 'broadcast',
      event: 'listening-activity',
      payload: activity,
    })
    .catch(console.error)
}

export function unsubscribe(channel: RealtimeChannel): void {
  supabase.removeChannel(channel)
}