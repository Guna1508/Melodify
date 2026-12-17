/**
 * Application Constants
 */

// Routes
export const ROUTES = {
  // Public
  LANDING: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',

  // Protected
  HOME: '/home',
  EXPLORE: '/explore',
  SEARCH: '/search',
  ARTIST: '/artist/:id',
  ALBUM: '/album/:id',
  PLAYLIST: '/playlist/:id',
  LIBRARY: '/library',
  LIKED_SONGS: '/liked-songs',
  RECENTLY_PLAYED: '/recently-played',
  QUEUE: '/queue',
  PROFILE: '/profile',
  SETTINGS: '/settings',

  // Admin
  ADMIN: '/admin',
  ADMIN_SONGS: '/admin/songs',
  ADMIN_ARTISTS: '/admin/artists',
  ADMIN_ALBUMS: '/admin/albums',
  ADMIN_USERS: '/admin/users',
} as const

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'melodify_auth_token',
  REFRESH_TOKEN: 'melodify_refresh_token',
  THEME: 'melodify_theme',
  PLAYER_STATE: 'melodify_player_state',
  QUEUE: 'melodify_queue',
  VOLUME: 'melodify_volume',
  RECENT_SEARCHES: 'melodify_recent_searches',
  SIDEBAR_COLLAPSED: 'melodify_sidebar_collapsed',
} as const

// Query Keys
export const QUERY_KEYS = {
  // Auth
  USER: ['user'],
  PROFILE: (userId: string) => ['profile', userId],
  SETTINGS: (userId: string) => ['settings', userId],

  // Music
  SONGS: ['songs'],
  SONG: (id: string) => ['song', id],
  SONGS_BY_ARTIST: (artistId: string) => ['songs', 'artist', artistId],
  SONGS_BY_ALBUM: (albumId: string) => ['songs', 'album', albumId],
  SONGS_BY_GENRE: (genre: string) => ['songs', 'genre', genre],
  FEATURED_SONGS: ['songs', 'featured'],
  RECENTLY_PLAYED: (userId: string) => ['recently-played', userId],
  LIKED_SONGS: (userId: string) => ['liked-songs', userId],

  ARTISTS: ['artists'],
  ARTIST: (id: string) => ['artist', id],
  ARTIST_TOP_TRACKS: (artistId: string) => ['artist', artistId, 'top-tracks'],
  ARTIST_ALBUMS: (artistId: string) => ['artist', artistId, 'albums'],
  ARTIST_RELATED: (artistId: string) => ['artist', artistId, 'related'],

  ALBUMS: ['albums'],
  ALBUM: (id: string) => ['album', id],
  ALBUM_TRACKS: (albumId: string) => ['album', albumId, 'tracks'],
  NEW_RELEASES: ['albums', 'new-releases'],

  PLAYLISTS: (userId: string) => ['playlists', userId],
  PLAYLIST: (id: string) => ['playlist', id],
  PLAYLIST_TRACKS: (playlistId: string) => ['playlist', playlistId, 'tracks'],
  PUBLIC_PLAYLISTS: ['playlists', 'public'],
  FEATURED_PLAYLISTS: ['playlists', 'featured'],

  // Search
  SEARCH: (query: string) => ['search', query],
  SEARCH_SUGGESTIONS: (query: string) => ['search', 'suggestions', query],

  // User Library
  SAVED_ALBUMS: (userId: string) => ['saved-albums', userId],
  FOLLOWED_ARTISTS: (userId: string) => ['followed-artists', userId],
  LISTENING_HISTORY: (userId: string) => ['listening-history', userId],
  LIBRARY_STATS: (userId: string) => ['library-stats', userId],
} as const

// Audio
export const AUDIO_CONSTANTS = {
  DEFAULT_VOLUME: 0.7,
  PRELOAD_NEXT_TRACK: true,
  CROSSFADE_DURATION: 5000, // 5 seconds
  SEEK_STEP: 10, // seconds
  VOLUME_STEP: 0.1,
  MIN_VOLUME: 0,
  MAX_VOLUME: 1,
  AUDIO_PRELOAD: 'metadata' as const,
} as const

// Player
export const PLAYER_CONSTANTS = {
  REPEAT_MODES: ['off', 'all', 'one'] as const,
  DEFAULT_REPEAT: 'off' as const,
  DEFAULT_SHUFFLE: false,
  PROGRESS_UPDATE_INTERVAL: 500, // ms
} as const

// UI
export const UI_CONSTANTS = {
  SIDEBAR_WIDTH: 280,
  SIDEBAR_COLLAPSED_WIDTH: 72,
  PLAYER_BAR_HEIGHT: 90,
  HEADER_HEIGHT: 64,
  MOBILE_BREAKPOINT: 768,
  TABLET_BREAKPOINT: 1024,
  DESKTOP_BREAKPOINT: 1440,
  TOAST_DURATION: 4000,
  TOAST_MAX_COUNT: 5,
  DEBOUNCE_SEARCH: 300,
  DEBOUNCE_RESIZE: 150,
  ANIMATION_DURATION: 250,
} as const

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  INFINITE_SCROLL_THRESHOLD: 0.8,
} as const

// Cloudinary
export const CLOUDINARY = {
  FOLDER_AUDIO: 'melodify/audio/songs',
  FOLDER_ALBUM_ARTWORK: 'melodify/artwork/albums',
  FOLDER_ARTIST_IMAGES: 'melodify/artwork/artists',
  FOLDER_PLAYLIST_COVERS: 'melodify/artwork/playlists',
  FOLDER_AVATARS: 'melodify/avatars',

  // Transformations
  AUDIO_DELIVERY: 'f_auto,q_auto:low,br_128k',
  IMAGE_THUMBNAIL: 'f_auto,q_auto,w_100,h_100,c_fill',
  IMAGE_CARD: 'f_auto,q_auto,w_300,h_300,c_fill',
  IMAGE_HERO: 'f_auto,q_auto,w_600,h_600,c_limit',
  ARTIST_PROFILE: 'f_auto,q_auto,w_200,h_200,c_fill,g_face',
  ARTIST_BANNER: 'f_auto,q_auto,w_1200,h_400,c_fill,g_center',
  AVATAR_SMALL: 'f_auto,q_auto,w_40,h_40,c_fill,g_face',
  AVATAR_MEDIUM: 'f_auto,q_auto,w_100,h_100,c_fill,g_face',
  AVATAR_LARGE: 'f_auto,q_auto,w_200,h_200,c_fill,g_face',
} as const

// Supabase
export const SUPABASE = {
  RECENTLY_PLAYED_LIMIT: 50,
  REALTIME_CHANNELS: {
    LISTENING_ACTIVITY: 'listening-activity',
    PLAYLIST_UPDATES: 'playlist-updates',
    USER_PRESENCE: 'user-presence',
  },
} as const

// Genres (common music genres)
export const GENRES = [
  'Pop',
  'Rock',
  'Hip Hop',
  'R&B',
  'Electronic',
  'Country',
  'Jazz',
  'Classical',
  'Reggae',
  'Blues',
  'Folk',
  'Metal',
  'Punk',
  'Indie',
  'Alternative',
  'Dance',
  'House',
  'Techno',
  'Trance',
  'Dubstep',
  'Drum & Bass',
  'Ambient',
  'Soundtrack',
  'World',
  'Latin',
  'K-Pop',
  'J-Pop',
  'Afrobeats',
  'Lo-fi',
  'Experimental',
] as const

// Theme
export const THEMES = ['dark', 'light', 'system'] as const
export type Theme = (typeof THEMES)[number]

// Media Session
export const MEDIA_SESSION_ACTIONS = [
  'play',
  'pause',
  'previoustrack',
  'nexttrack',
  'seekbackward',
  'seekforward',
  'skipad',
] as const