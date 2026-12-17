/**
 * Music Domain Types
 * Core types for songs, artists, albums, playlists
 */

export type MusicSource = 'cloudinary' | 'jamendo' | 'fma' | 'archive'

export interface Artist {
  id: string
  name: string
  biography?: string
  imageUrl?: string
  bannerUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Album {
  id: string
  title: string
  artistId: string
  artist?: Artist
  artworkUrl?: string
  releaseDate?: string
  description?: string
  createdAt: string
  updatedAt: string
  songCount?: number
  totalDuration?: number
}

export interface Song {
  id: string
  title: string
  artistId: string
  artist?: Artist
  albumId?: string
  album?: Album

  // Cloudinary references
  cloudinaryPublicId: string
  audioUrl: string
  artworkUrl?: string

  duration: number
  genre?: string
  releaseDate?: string
  trackNumber?: number
  source: MusicSource
  licenseName?: string
  attribution?: string
  isExplicit: boolean
  playCount: number
  createdAt: string
  updatedAt: string
}

export interface Playlist {
  id: string
  userId: string
  name: string
  description?: string
  artworkUrl?: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
  songCount?: number
  totalDuration?: number
  user?: UserProfile
  songs?: PlaylistSong[]
}

export interface PlaylistSong {
  id: string
  playlistId: string
  songId: string
  position: number
  addedAt: string
  song?: Song
}

export interface UserProfile {
  id: string
  username: string
  fullName?: string
  avatarUrl?: string
  bio?: string
  isAdmin: boolean
  createdAt: string
  updatedAt: string
}

export interface UserLibraryStats {
  userId: string
  likedSongsCount: number
  playlistsCount: number
  savedAlbumsCount: number
  followedArtistsCount: number
}

export interface SearchResult {
  songs: Song[]
  artists: Artist[]
  albums: Album[]
  playlists: Playlist[]
  profiles: UserProfile[]
}

export interface QueueItem extends Song {
  queueId: string
  addedAt: number
}

export interface PlayerState {
  currentTrack: Song | null
  queue: QueueItem[]
  queueIndex: number
  isPlaying: boolean
  volume: number
  progress: number
  duration: number
  isMuted: boolean
  repeatMode: 'off' | 'all' | 'one'
  shuffle: boolean
}

export type RepeatMode = 'off' | 'all' | 'one'

export interface MediaSessionMetadata {
  title: string
  artist: string
  album?: string
  artwork: { src: string; sizes: string; type: string }[]
  duration?: number
}