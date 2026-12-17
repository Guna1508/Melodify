/**
 * Supabase Database Queries
 * Typed database operations for all tables
 */

import { getSupabaseBrowserClient } from './client'
import type {
  Profile,
  Artist,
  Album,
  Song,
  Playlist,
  PlaylistSong,
  LikedSong,
  SavedAlbum,
  FollowedArtist,
  RecentlyPlayed,
  ListeningHistory,
  UserSettings,
  SongDetails,
  PlaylistDetails,
  UserLibraryStats,
} from '@/types/database'

export interface Genre {
  name: string
  songCount: number
}

export interface MoodPlaylist {
  id: string
  name: string
  mood: string
  playlistCount: number
}

const supabase = getSupabaseBrowserClient()

// ============================================
// PROFILES
// ============================================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return data
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('username', username).single()
  if (error) throw error
  return data
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').update(updates).eq('id', userId).select().single()
  if (error) throw error
  return data
}

export async function searchProfiles(query: string, limit = 10): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
    .limit(limit)
  if (error) throw error
  return data || []
}

// ============================================
// ARTISTS
// ============================================

export async function getArtist(artistId: string): Promise<Artist | null> {
  const { data, error } = await supabase.from('artists').select('*').eq('id', artistId).single()
  if (error) throw error
  return data
}

export async function getArtists(limit = 50, offset = 0): Promise<Artist[]> {
  const { data, error } = await supabase.from('artists').select('*').order('name').range(offset, offset + limit - 1)
  if (error) throw error
  return data || []
}

export async function searchArtists(query: string, limit = 20): Promise<Artist[]> {
  const { data, error } = await supabase
    .from('artists')
    .select('*')
    .ilike('name', `%${query}%`)
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function createArtist(artist: Omit<Artist, 'id' | 'created_at' | 'updated_at'>): Promise<Artist | null> {
  const { data, error } = await supabase.from('artists').insert(artist).select().single()
  if (error) throw error
  return data
}

export async function updateArtist(artistId: string, updates: Partial<Artist>): Promise<Artist | null> {
  const { data, error } = await supabase.from('artists').update(updates).eq('id', artistId).select().single()
  if (error) throw error
  return data
}

export async function deleteArtist(artistId: string): Promise<void> {
  const { error } = await supabase.from('artists').delete().eq('id', artistId)
  if (error) throw error
}

// ============================================
// ALBUMS
// ============================================

export async function getAlbum(albumId: string): Promise<Album | null> {
  const { data, error } = await supabase.from('albums').select('*, artists(*)').eq('id', albumId).single()
  if (error) throw error
  return data
}

export async function getAlbums(limit = 50, offset = 0): Promise<Album[]> {
  const { data, error } = await supabase
    .from('albums')
    .select('*, artists(*)')
    .order('release_date', { ascending: false, nullsFirst: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data || []
}

export async function getAlbumsByArtist(artistId: string): Promise<Album[]> {
  const { data, error } = await supabase
    .from('albums')
    .select('*, artists(*)')
    .eq('artist_id', artistId)
    .order('release_date', { ascending: false, nullsFirst: false })
  if (error) throw error
  return data || []
}

export async function searchAlbums(query: string, limit = 20): Promise<Album[]> {
  const { data, error } = await supabase
    .from('albums')
    .select('*')
    .ilike('title', `%${query}%`)
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function createAlbum(album: Omit<Album, 'id' | 'created_at' | 'updated_at'>): Promise<Album | null> {
  const { data, error } = await supabase.from('albums').insert(album).select().single()
  if (error) throw error
  return data
}

export async function updateAlbum(albumId: string, updates: Partial<Album>): Promise<Album | null> {
  const { data, error } = await supabase.from('albums').update(updates).eq('id', albumId).select().single()
  if (error) throw error
  return data
}

export async function deleteAlbum(albumId: string): Promise<void> {
  const { error } = await supabase.from('albums').delete().eq('id', albumId)
  if (error) throw error
}

// ============================================
// SONGS
// ============================================

export async function getSong(songId: string): Promise<Song | null> {
  const { data, error } = await supabase.from('songs').select('*').eq('id', songId).single()
  if (error) throw error
  return data
}

export async function getSongDetails(songId: string): Promise<SongDetails | null> {
  const { data, error } = await supabase.from('song_details').select('*').eq('id', songId).single()
  if (error) throw error
  return data
}

export async function getSongs(limit = 50, offset = 0): Promise<Song[]> {
  const { data, error } = await supabase.from('songs').select('*').order('created_at', { ascending: false }).range(offset, offset + limit - 1)
  if (error) throw error
  return data || []
}

export async function getSongsByArtist(artistId: string): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .eq('artist_id', artistId)
    .order('track_number', { ascending: true, nullsFirst: true })
  if (error) throw error
  return data || []
}

export async function getSongsByAlbum(albumId: string): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .eq('album_id', albumId)
    .order('track_number', { ascending: true, nullsFirst: true })
  if (error) throw error
  return data || []
}

export async function searchSongs(query: string, limit = 20): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .or(`title.ilike.%${query}%,artist_name.ilike.%${query}%,album_title.ilike.%${query}%`)
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function fullTextSearchSongs(query: string, limit = 20): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .textSearch('search_vector', query, { type: 'websearch' })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getFeaturedSongs(limit = 20): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .order('play_count', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function createSong(song: Omit<Song, 'id' | 'created_at' | 'updated_at' | 'play_count'>): Promise<Song | null> {
  const { data, error } = await supabase.from('songs').insert(song).select().single()
  if (error) throw error
  return data
}

export async function updateSong(songId: string, updates: Partial<Song>): Promise<Song | null> {
  const { data, error } = await supabase.from('songs').update(updates).eq('id', songId).select().single()
  if (error) throw error
  return data
}

export async function deleteSong(songId: string): Promise<void> {
  const { error } = await supabase.from('songs').delete().eq('id', songId)
  if (error) throw error
}

export async function incrementPlayCount(songId: string): Promise<void> {
  const { error } = await supabase.rpc('increment_play_count', { song_id: songId })
  if (error) throw error
}

// ============================================
// PLAYLISTS
// ============================================

export async function getPlaylist(playlistId: string): Promise<Playlist | null> {
  const { data, error } = await supabase.from('playlists').select('*').eq('id', playlistId).single()
  if (error) throw error
  return data
}

export async function getPlaylistDetails(playlistId: string): Promise<PlaylistDetails | null> {
  const { data, error } = await supabase.from('playlist_details').select('*').eq('id', playlistId).single()
  if (error) throw error
  return data
}

export async function getUserPlaylists(userId: string): Promise<Playlist[]> {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function getPublicPlaylists(limit = 50): Promise<Playlist[]> {
  const { data, error } = await supabase
    .from('playlists')
    .select('*')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function createPlaylist(playlist: Omit<Playlist, 'id' | 'created_at' | 'updated_at'>): Promise<Playlist | null> {
  const { data, error } = await supabase.from('playlists').insert(playlist).select().single()
  if (error) throw error
  return data
}

export async function updatePlaylist(playlistId: string, updates: Partial<Playlist>): Promise<Playlist | null> {
  const { data, error } = await supabase.from('playlists').update(updates).eq('id', playlistId).select().single()
  if (error) throw error
  return data
}

export async function deletePlaylist(playlistId: string): Promise<void> {
  const { error } = await supabase.from('playlists').delete().eq('id', playlistId)
  if (error) throw error
}

// ============================================
// PLAYLIST SONGS
// ============================================

export async function getPlaylistSongs(playlistId: string): Promise<PlaylistSong[]> {
  const { data, error } = await supabase
    .from('playlist_songs')
    .select('*, songs(*, artists(*), albums(*))')
    .eq('playlist_id', playlistId)
    .order('position')
  if (error) throw error
  return data || []
}

export async function addSongToPlaylist(playlistId: string, songId: string, position?: number): Promise<PlaylistSong | null> {
  const { data: existing } = await supabase.from('playlist_songs').select('position').eq('playlist_id', playlistId).order('position', { ascending: false }).limit(1)
  const nextPosition = position ?? (existing?.[0]?.position ?? -1) + 1

  const { data, error } = await supabase
    .from('playlist_songs')
    .insert({ playlist_id: playlistId, song_id: songId, position: nextPosition })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function addSongsToPlaylist(playlistId: string, songIds: string[]): Promise<PlaylistSong[]> {
  const { data: existing } = await supabase.from('playlist_songs').select('position').eq('playlist_id', playlistId).order('position', { ascending: false }).limit(1)
  let nextPosition = (existing?.[0]?.position ?? -1) + 1

  const inserts = songIds.map((songId) => ({
    playlist_id: playlistId,
    song_id: songId,
    position: nextPosition++,
  }))

  const { data, error } = await supabase.from('playlist_songs').insert(inserts).select()
  if (error) throw error
  return data || []
}

export async function removeSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
  const { error } = await supabase.from('playlist_songs').delete().eq('playlist_id', playlistId).eq('song_id', songId)
  if (error) throw error
}

export async function reorderPlaylistSong(playlistId: string, songId: string, newPosition: number): Promise<void> {
  const { error } = await supabase.from('playlist_songs').update({ position: newPosition }).eq('playlist_id', playlistId).eq('song_id', songId)
  if (error) throw error
}

// ============================================
// LIKED SONGS
// ============================================

export async function getLikedSongs(userId: string): Promise<LikedSong[]> {
  const { data, error } = await supabase
    .from('liked_songs')
    .select('*, songs(*, artists(*), albums(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function isSongLiked(userId: string, songId: string): Promise<boolean> {
  const { data, error } = await supabase.from('liked_songs').select('id').eq('user_id', userId).eq('song_id', songId).maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function likeSong(userId: string, songId: string): Promise<LikedSong | null> {
  const { data, error } = await supabase.from('liked_songs').insert({ user_id: userId, song_id: songId }).select().single()
  if (error) throw error
  return data
}

export async function unlikeSong(userId: string, songId: string): Promise<void> {
  const { error } = await supabase.from('liked_songs').delete().eq('user_id', userId).eq('song_id', songId)
  if (error) throw error
}

export async function toggleLikeSong(userId: string, songId: string): Promise<boolean> {
  const liked = await isSongLiked(userId, songId)
  if (liked) {
    await unlikeSong(userId, songId)
    return false
  }
  await likeSong(userId, songId)
  return true
}

// ============================================
// SAVED ALBUMS
// ============================================

export async function getSavedAlbums(userId: string): Promise<SavedAlbum[]> {
  const { data, error } = await supabase
    .from('saved_albums')
    .select('*, albums(*, artists(*))')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function isAlbumSaved(userId: string, albumId: string): Promise<boolean> {
  const { data, error } = await supabase.from('saved_albums').select('id').eq('user_id', userId).eq('album_id', albumId).maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function saveAlbum(userId: string, albumId: string): Promise<SavedAlbum | null> {
  const { data, error } = await supabase.from('saved_albums').insert({ user_id: userId, album_id: albumId }).select().single()
  if (error) throw error
  return data
}

export async function unsaveAlbum(userId: string, albumId: string): Promise<void> {
  const { error } = await supabase.from('saved_albums').delete().eq('user_id', userId).eq('album_id', albumId)
  if (error) throw error
}

// ============================================
// FOLLOWED ARTISTS
// ============================================

export async function getFollowedArtists(userId: string): Promise<FollowedArtist[]> {
  const { data, error } = await supabase
    .from('followed_artists')
    .select('*, artists(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function isArtistFollowed(userId: string, artistId: string): Promise<boolean> {
  const { data, error } = await supabase.from('followed_artists').select('id').eq('user_id', userId).eq('artist_id', artistId).maybeSingle()
  if (error && error.code !== 'PGRST116') throw error
  return !!data
}

export async function followArtist(userId: string, artistId: string): Promise<FollowedArtist | null> {
  const { data, error } = await supabase.from('followed_artists').insert({ user_id: userId, artist_id: artistId }).select().single()
  if (error) throw error
  return data
}

export async function unfollowArtist(userId: string, artistId: string): Promise<void> {
  const { error } = await supabase.from('followed_artists').delete().eq('user_id', userId).eq('artist_id', artistId)
  if (error) throw error
}

// ============================================
// RECENTLY PLAYED
// ============================================

export async function getRecentlyPlayed(userId: string, limit = 50): Promise<RecentlyPlayed[]> {
  const { data, error } = await supabase
    .from('recently_played')
    .select('*, songs(*, artists(*), albums(*))')
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function addToRecentlyPlayed(userId: string, songId: string): Promise<RecentlyPlayed | null> {
  const { data, error } = await supabase.from('recently_played').insert({ user_id: userId, song_id: songId }).select().single()
  if (error) throw error
  return data
}

// ============================================
// LISTENING HISTORY
// ============================================

export async function getListeningHistory(userId: string, limit = 100, offset = 0): Promise<ListeningHistory[]> {
  const { data, error } = await supabase
    .from('listening_history')
    .select('*, songs(*, artists(*), albums(*))')
    .eq('user_id', userId)
    .order('played_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (error) throw error
  return data || []
}

export async function addToListeningHistory(
  userId: string,
  songId: string,
  playbackDuration?: number,
  completed = false
): Promise<ListeningHistory | null> {
  const { data, error } = await supabase
    .from('listening_history')
    .insert({ user_id: userId, song_id: songId, playback_duration: playbackDuration, completed })
    .select()
    .single()
  if (error) throw error
  return data
}

// ============================================
// USER SETTINGS
// ============================================

export async function getUserSettings(userId: string): Promise<UserSettings | null> {
  const { data, error } = await supabase.from('user_settings').select('*').eq('user_id', userId).single()
  if (error) throw error
  return data
}

export async function updateUserSettings(userId: string, updates: Partial<UserSettings>): Promise<UserSettings | null> {
  const { data, error } = await supabase.from('user_settings').update(updates).eq('user_id', userId).select().single()
  if (error) throw error
  return data
}

// ============================================
// LIBRARY STATS
// ============================================

export async function getLibraryStats(userId: string): Promise<UserLibraryStats | null> {
  const { data, error } = await supabase.from('user_library_stats').select('*').eq('user_id', userId).single()
  if (error) throw error
  return data
}

// ============================================
// EXPLORE / CHARTS
// ============================================

export async function getGenres(): Promise<Genre[]> {
  const { data, error } = await supabase
    .from('songs')
    .select('genre')
    .not('genre', 'is', null)
  if (error) throw error

  const genreCounts = new Map<string, number>()
  data?.forEach((song) => {
    if (song.genre) {
      genreCounts.set(song.genre, (genreCounts.get(song.genre) || 0) + 1)
    }
  })

  return Array.from(genreCounts.entries())
    .map(([name, songCount]) => ({ name, songCount }))
    .sort((a, b) => b.songCount - a.songCount)
}

export async function getSongsByGenre(genre: string, limit = 50): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .eq('genre', genre)
    .order('play_count', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getMoodPlaylists(mood: string, limit = 20): Promise<PlaylistDetails[]> {
  const { data, error } = await supabase
    .from('playlist_details')
    .select('*')
    .ilike('name', `%${mood}%`)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getTopSongs(limit = 50): Promise<SongDetails[]> {
  const { data, error } = await supabase
    .from('song_details')
    .select('*')
    .order('play_count', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getTopArtists(limit = 50): Promise<Artist[]> {
  const { data, error } = await supabase
    .from('artists')
    .select('*')
    .order('name')
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getTopAlbums(limit = 50): Promise<Album[]> {
  const { data, error } = await supabase
    .from('albums')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function getCharts(): Promise<{
  topSongs: SongDetails[]
  topArtists: Artist[]
  topAlbums: Album[]
}> {
  const [topSongs, topArtists, topAlbums] = await Promise.all([
    getTopSongs(10),
    getTopArtists(10),
    getTopAlbums(10),
  ])
  return { topSongs, topArtists, topAlbums }
}