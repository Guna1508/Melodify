/**
 * Music Catalog Service
 * High-level queries combining database and Cloudinary
 */

import {
  getSongDetails,
  getSongsByArtist,
  getSongsByAlbum,
  getAlbumsByArtist,
  getArtist,
  getArtists,
  getAlbum,
  getAlbums,
  getFeaturedSongs,
  searchSongs,
  fullTextSearchSongs,
  getSongsByGenre,
  getPlaylistDetails,
  getPlaylistSongs,
  getLikedSongs,
  getSavedAlbums,
  getFollowedArtists,
  getRecentlyPlayed,
  getListeningHistory,
  getLibraryStats,
  incrementPlayCount,
  addToRecentlyPlayed,
  addToListeningHistory,
  likeSong,
  unlikeSong,
  isSongLiked,
  saveAlbum,
  unsaveAlbum,
  isAlbumSaved,
  followArtist,
  unfollowArtist,
  isArtistFollowed,
} from '@/services/supabase/database'
import { useAuthStore } from '@/stores/authStore'
import { getSupabaseBrowserClient } from '@/services/supabase/client'
import { getAudioUrl, ImagePresets } from '@/services/cloudinary/delivery'
import type { Song, Artist, Album, Playlist } from '@/types/music'
import type { Album as DbAlbum, PlaylistSong as DbPlaylistSong, LikedSong, SavedAlbum, FollowedArtist, RecentlyPlayed, ListeningHistory, SongDetails, PlaylistDetails, Artist as DbArtist } from '@/types/database'

import type { Song as DbSong } from '@/types/database'

// Transform database song (from songs table) to domain song
function transformSongFromTable(dbSong: DbSong): Song {
  return {
    id: dbSong.id,
    title: dbSong.title,
    artistId: dbSong.artist_id,
    artist: undefined,
    albumId: dbSong.album_id || undefined,
    album: undefined,
    cloudinaryPublicId: dbSong.cloudinary_public_id,
    audioUrl: dbSong.audio_url || getAudioUrl(dbSong.cloudinary_public_id),
    artworkUrl: dbSong.artwork_url || undefined,
    duration: dbSong.duration,
    genre: dbSong.genre || undefined,
    releaseDate: dbSong.release_date || undefined,
    trackNumber: dbSong.track_number || undefined,
    source: dbSong.source as Song['source'],
    licenseName: dbSong.license_name || undefined,
    attribution: dbSong.attribution || undefined,
    isExplicit: dbSong.is_explicit,
    playCount: dbSong.play_count,
    createdAt: dbSong.created_at,
    updatedAt: dbSong.updated_at,
  }
}

// A song joined with its artist and album rows
type JoinedSong = DbSong & { artists: DbArtist | null; albums: DbAlbum | null }

export function transformJoinedSong(row: JoinedSong): Song {
  const song = transformSongFromTable(row)
  return {
    ...song,
    artist: row.artists ? transformArtist(row.artists) : undefined,
    album: row.albums ? transformAlbum(row.albums) : undefined,
    artworkUrl: song.artworkUrl || row.albums?.artwork_url || undefined,
  }
}

// Transform database song (from song_details view) to domain song with optimized URLs
function transformSong(dbSong: SongDetails): Song {
  return {
    id: dbSong.id,
    title: dbSong.title,
    artistId: dbSong.artist_id,
    artist: dbSong.artist_name
      ? {
          id: dbSong.artist_id,
          name: dbSong.artist_name,
          imageUrl: dbSong.artist_image_url || undefined,
          createdAt: dbSong.created_at,
          updatedAt: dbSong.updated_at,
        }
      : undefined,
    albumId: dbSong.album_id ?? undefined,
    album: dbSong.album_title
      ? {
          id: dbSong.album_id!,
          title: dbSong.album_title,
          artworkUrl: dbSong.album_artwork_url ?? undefined,
          artistId: dbSong.artist_id,
          createdAt: dbSong.created_at,
          updatedAt: dbSong.updated_at,
        }
      : undefined,
    cloudinaryPublicId: dbSong.cloudinary_public_id,
    audioUrl: dbSong.audio_url || getAudioUrl(dbSong.cloudinary_public_id),
    artworkUrl: dbSong.artwork_url ?? dbSong.album_artwork_url ?? undefined,
    duration: dbSong.duration,
    genre: dbSong.genre ?? undefined,
    releaseDate: dbSong.release_date ?? undefined,
    trackNumber: dbSong.track_number ?? undefined,
    source: dbSong.source as Song['source'],
    licenseName: dbSong.license_name ?? undefined,
    attribution: dbSong.attribution ?? undefined,
    isExplicit: dbSong.is_explicit,
    playCount: dbSong.play_count,
    createdAt: dbSong.created_at,
    updatedAt: dbSong.updated_at,
  }
}

function transformArtist(dbArtist: DbArtist): Artist {
  return {
    id: dbArtist.id,
    name: dbArtist.name,
    biography: dbArtist.biography || undefined,
    imageUrl: dbArtist.image_url || undefined,
    bannerUrl: dbArtist.banner_url || undefined,
    createdAt: dbArtist.created_at,
    updatedAt: dbArtist.updated_at,
  }
}

function transformAlbum(dbAlbum: DbAlbum & { artists?: DbArtist | null }): Album {
  return {
    artist: dbAlbum.artists ? transformArtist(dbAlbum.artists) : undefined,
    id: dbAlbum.id,
    artistId: dbAlbum.artist_id,
    title: dbAlbum.title,
    artworkUrl: dbAlbum.artwork_url || undefined,
    releaseDate: dbAlbum.release_date || undefined,
    description: dbAlbum.description || undefined,
    createdAt: dbAlbum.created_at,
    updatedAt: dbAlbum.updated_at,
  }
}

function transformPlaylist(dbPlaylist: PlaylistDetails): Playlist {
  return {
    id: dbPlaylist.id,
    userId: dbPlaylist.user_id,
    name: dbPlaylist.name,
    description: dbPlaylist.description ?? undefined,
    artworkUrl: dbPlaylist.artwork_url ?? undefined,
    isPublic: dbPlaylist.is_public,
    createdAt: dbPlaylist.created_at,
    updatedAt: dbPlaylist.updated_at,
    songCount: dbPlaylist.song_count,
    totalDuration: dbPlaylist.total_duration,
  }
}

/** Drop explicit songs when the listener has turned explicit content off */
function allowed(songs: Song[]): Song[] {
  return useAuthStore.getState().settings?.explicit_content === false ? songs.filter((s) => !s.isExplicit) : songs
}

// ============================================
// SONGS
// ============================================

export async function fetchSong(songId: string): Promise<Song | null> {
  const dbSong = await getSongDetails(songId)
  return dbSong ? transformSong(dbSong) : null
}

export async function fetchSongsByArtist(artistId: string): Promise<Song[]> {
  const dbSongs = await getSongsByArtist(artistId)
  return allowed(dbSongs.map(transformSong))
}

export async function fetchSongsByAlbum(albumId: string): Promise<Song[]> {
  const dbSongs = await getSongsByAlbum(albumId)
  return allowed(dbSongs.map(transformSong))
}

export async function fetchFeaturedSongs(limit = 20): Promise<Song[]> {
  const dbSongs = await getFeaturedSongs(limit)
  return allowed(dbSongs.map(transformSong))
}

export async function fetchSongsByGenre(genre: string, limit = 50): Promise<Song[]> {
  const dbSongs = await getSongsByGenre(genre, limit)
  return allowed(dbSongs.map(transformSong))
}

export async function searchCatalog(query: string, limit = 20): Promise<Song[]> {
  const dbSongs = await searchSongs(query, limit)
  return allowed(dbSongs.map(transformSong))
}

export async function fullTextSearch(query: string, limit = 20): Promise<Song[]> {
  const dbSongs = await fullTextSearchSongs(query, limit)
  return allowed(dbSongs.map(transformSong))
}

// ============================================
// ARTISTS
// ============================================

export async function fetchArtist(artistId: string): Promise<Artist | null> {
  const dbArtist = await getArtist(artistId)
  return dbArtist ? transformArtist(dbArtist) : null
}

export async function fetchArtistAlbums(artistId: string): Promise<Album[]> {
  const dbAlbums = await getAlbumsByArtist(artistId)
  return dbAlbums.map(transformAlbum)
}

export async function fetchArtistTopTracks(artistId: string, limit = 10): Promise<Song[]> {
  const dbSongs = await getSongsByArtist(artistId)
  return allowed(dbSongs.sort((a, b) => b.play_count - a.play_count).map(transformSong)).slice(0, limit)
}

// ============================================
// ALBUMS
// ============================================

export async function fetchAlbum(albumId: string): Promise<Album | null> {
  const dbAlbum = await getAlbum(albumId)
  return dbAlbum ? transformAlbum(dbAlbum) : null
}

export async function fetchAlbumTracks(albumId: string): Promise<Song[]> {
  const dbSongs = await getSongsByAlbum(albumId)
  return allowed(dbSongs.map(transformSong))
}

export async function fetchNewReleases(limit = 20): Promise<Album[]> {
  const dbAlbums = await getAlbums(limit)
  return dbAlbums
    .filter((a) => a.release_date)
    .sort((a, b) => new Date(b.release_date!).getTime() - new Date(a.release_date!).getTime())
    .map(transformAlbum)
}

// ============================================
// PLAYLISTS
// ============================================

export async function fetchPlaylist(playlistId: string): Promise<Playlist | null> {
  const dbPlaylist = await getPlaylistDetails(playlistId)
  return dbPlaylist ? transformPlaylist(dbPlaylist) : null
}

export async function fetchPlaylistTracks(playlistId: string): Promise<Song[]> {
  const dbSongs = await getPlaylistSongs(playlistId) as unknown as PlaylistSongWithSong[]
  return allowed(dbSongs.filter((ps) => ps.songs).map((ps) => transformJoinedSong(ps.songs!)))
}

export async function fetchUserPlaylists(userId: string): Promise<Playlist[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from('playlist_details')
    .select('*')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
  if (error) throw error
  return (data as PlaylistDetails[]).map(transformPlaylist)
}

// ============================================
// USER LIBRARY
// ============================================

type LikedSongWithSong = LikedSong & { songs: JoinedSong | null }
type SavedAlbumWithAlbum = SavedAlbum & { albums: DbAlbum | null }
type FollowedArtistWithArtist = FollowedArtist & { artists: DbArtist | null }
type RecentlyPlayedWithSong = RecentlyPlayed & { songs: JoinedSong | null }
type ListeningHistoryWithSong = ListeningHistory & { songs: JoinedSong | null }
type PlaylistSongWithSong = DbPlaylistSong & { songs: JoinedSong | null }

export async function fetchLikedSongs(userId: string): Promise<Song[]> {
  const dbSongs = await getLikedSongs(userId) as unknown as LikedSongWithSong[]
  return allowed(dbSongs.filter((ls) => ls.songs).map((ls) => transformJoinedSong(ls.songs!)))
}

export async function fetchSavedAlbums(userId: string): Promise<Album[]> {
  const dbAlbums = await getSavedAlbums(userId) as unknown as SavedAlbumWithAlbum[]
  return dbAlbums
    .filter((sa) => sa.albums)
    .map((sa) => transformAlbum(sa.albums!))
}

export async function fetchFollowedArtists(userId: string): Promise<Artist[]> {
  const dbArtists = await getFollowedArtists(userId) as unknown as FollowedArtistWithArtist[]
  return dbArtists
    .filter((fa) => fa.artists)
    .map((fa) => transformArtist(fa.artists!))
}

export async function fetchRecentlyPlayed(userId: string, limit = 50): Promise<Song[]> {
  const dbSongs = await getRecentlyPlayed(userId, limit) as unknown as RecentlyPlayedWithSong[]
  return allowed(dbSongs.filter((rp) => rp.songs).map((rp) => transformJoinedSong(rp.songs!)))
}

export async function fetchListeningHistory(userId: string, limit = 100): Promise<Song[]> {
  const dbSongs = await getListeningHistory(userId, limit) as unknown as ListeningHistoryWithSong[]
  return allowed(dbSongs.filter((lh) => lh.songs).map((lh) => transformJoinedSong(lh.songs!)))
}

export async function fetchLibraryStats(userId: string) {
  return getLibraryStats(userId)
}

// ============================================
// PLAYBACK TRACKING
// ============================================

export async function trackPlay(
  userId: string,
  songId: string,
  playbackDuration?: number,
  completed = false
): Promise<void> {
  await Promise.all([
    incrementPlayCount(songId),
    addToRecentlyPlayed(userId, songId),
    addToListeningHistory(userId, songId, playbackDuration, completed),
  ])
}

// ============================================
// USER INTERACTIONS
// ============================================

export async function toggleLike(userId: string, songId: string): Promise<boolean> {
  const liked = await isSongLiked(userId, songId)
  if (liked) {
    await unlikeSong(userId, songId)
    return false
  }
  await likeSong(userId, songId)
  return true
}

export async function toggleSaveAlbum(userId: string, albumId: string): Promise<boolean> {
  const saved = await isAlbumSaved(userId, albumId)
  if (saved) {
    await unsaveAlbum(userId, albumId)
    return false
  }
  await saveAlbum(userId, albumId)
  return true
}

export async function toggleFollowArtist(userId: string, artistId: string): Promise<boolean> {
  const followed = await isArtistFollowed(userId, artistId)
  if (followed) {
    await unfollowArtist(userId, artistId)
    return false
  }
  await followArtist(userId, artistId)
  return true
}

// ============================================
// IMAGE HELPERS
// ============================================

export function getAlbumArtworkUrls(artworkUrl?: string) {
  if (!artworkUrl) return null
  const publicId = artworkUrl.split('/').pop()?.split('.')[0] || ''
  return {
    thumbnail: ImagePresets.albumThumbnail(publicId),
    card: ImagePresets.albumCard(publicId),
    hero: ImagePresets.albumHero(publicId),
    blur: ImagePresets.blurPlaceholder(publicId),
  }
}

export function getArtistImageUrls(imageUrl?: string, bannerUrl?: string) {
  const result: Record<string, string | null> = {}
  if (imageUrl) {
    const publicId = imageUrl.split('/').pop()?.split('.')[0] || ''
    result.profile = ImagePresets.artistProfile(publicId)
    result.blur = ImagePresets.blurPlaceholder(publicId)
  }
  if (bannerUrl) {
    const publicId = bannerUrl.split('/').pop()?.split('.')[0] || ''
    result.banner = ImagePresets.artistBanner(publicId)
  }
  return result
}

export function getPlaylistArtworkUrls(artworkUrl?: string) {
  if (!artworkUrl) return null
  const publicId = artworkUrl.split('/').pop()?.split('.')[0] || ''
  return {
    card: ImagePresets.playlistCard(publicId),
    hero: ImagePresets.playlistHero(publicId),
    blur: ImagePresets.blurPlaceholder(publicId),
  }
}

export function getAvatarUrls(avatarUrl?: string) {
  if (!avatarUrl) return null
  const publicId = avatarUrl.split('/').pop()?.split('.')[0] || ''
  return {
    small: ImagePresets.avatarSmall(publicId),
    medium: ImagePresets.avatarMedium(publicId),
    large: ImagePresets.avatarLarge(publicId),
  }
}
export async function fetchArtists(limit = 20): Promise<Artist[]> {
  return (await getArtists(limit)).map(transformArtist)
}

export async function fetchPublicPlaylists(limit = 20): Promise<Playlist[]> {
  const { data, error } = await getSupabaseBrowserClient()
    .from('playlist_details')
    .select('*')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return (data as PlaylistDetails[]).map(transformPlaylist)
}

// ============================================
// SEARCH
// ============================================

export async function searchEverything(query: string) {
  // Characters that would break the PostgREST filter syntax
  const q = query.replace(/[,()%*\\"]/g, ' ').trim()
  if (!q) return { songs: [] as Song[], artists: [] as Artist[], albums: [] as Album[], playlists: [] as Playlist[] }
  const db = getSupabaseBrowserClient()
  const like = `%${q}%`
  const [songs, artists, albums, playlists] = await Promise.all([
    db.from('song_details').select('*').or(`title.ilike.${like},artist_name.ilike.${like},album_title.ilike.${like},genre.ilike.${like}`).limit(30),
    db.from('artists').select('*').ilike('name', like).limit(12),
    db.from('albums').select('*, artists(*)').ilike('title', like).limit(12),
    db.from('playlist_details').select('*').eq('is_public', true).ilike('name', like).limit(12),
  ])
  const failed = songs.error || artists.error || albums.error || playlists.error
  if (failed) throw failed
  return {
    songs: allowed((songs.data as SongDetails[]).map(transformSong)),
    artists: (artists.data as DbArtist[]).map(transformArtist),
    albums: (albums.data as (DbAlbum & { artists: DbArtist | null })[]).map(transformAlbum),
    playlists: (playlists.data as PlaylistDetails[]).map(transformPlaylist),
  }
}

export async function clearRecentlyPlayed(userId: string): Promise<void> {
  const db = getSupabaseBrowserClient()
  for (const table of ['recently_played', 'listening_history'] as const) {
    const { error } = await db.from(table).delete().eq('user_id', userId)
    if (error) throw error
  }
}

/** Swap two songs' positions inside a playlist */
export async function swapPlaylistSongs(playlistId: string, songIds: string[]): Promise<void> {
  const db = getSupabaseBrowserClient()
  const results = await Promise.all(
    songIds.map((songId, position) => db.from('playlist_songs').update({ position }).eq('playlist_id', playlistId).eq('song_id', songId))
  )
  const failed = results.find((r) => r.error)
  if (failed?.error) throw failed.error
}
