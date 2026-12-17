/**
 * Types Barrel Export
 *
 * Database types (from Supabase schema) - prefixed with Db
 * Domain types (frontend models) - no prefix
 */

// Database types (raw from Supabase)
export type {
  Profile,
  Artist as DbArtist,
  Album as DbAlbum,
  Song as DbSong,
  Playlist as DbPlaylist,
  PlaylistSong as DbPlaylistSong,
  LikedSong,
  SavedAlbum,
  FollowedArtist,
  RecentlyPlayed,
  ListeningHistory,
  UserSettings,
  SongDetails,
  PlaylistDetails,
  UserLibraryStats as DbUserLibraryStats,
} from './database'

// Domain types (frontend models)
export * from './music'

// Auth types
export * from './auth'

// UI types
export * from './ui'