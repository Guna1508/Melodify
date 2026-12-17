/**
 * Supabase Database Types
 * Generated from schema - update when schema changes
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          is_admin: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          is_admin?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          }
        ]
      }
      artists: {
        Row: {
          id: string
          name: string
          biography: string | null
          image_url: string | null
          banner_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          biography?: string | null
          image_url?: string | null
          banner_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          biography?: string | null
          image_url?: string | null
          banner_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      albums: {
        Row: {
          id: string
          title: string
          artist_id: string
          artwork_url: string | null
          release_date: string | null
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          artist_id: string
          artwork_url?: string | null
          release_date?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          artist_id?: string
          artwork_url?: string | null
          release_date?: string | null
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "albums_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          }
        ]
      }
      songs: {
        Row: {
          id: string
          title: string
          artist_id: string
          album_id: string | null
          cloudinary_public_id: string
          audio_url: string
          artwork_url: string | null
          duration: number
          genre: string | null
          release_date: string | null
          track_number: number | null
          source: string
          license_name: string | null
          attribution: string | null
          is_explicit: boolean
          play_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          artist_id: string
          album_id?: string | null
          cloudinary_public_id: string
          audio_url: string
          artwork_url?: string | null
          duration: number
          genre?: string | null
          release_date?: string | null
          track_number?: number | null
          source?: string
          license_name?: string | null
          attribution?: string | null
          is_explicit?: boolean
          play_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          artist_id?: string
          album_id?: string | null
          cloudinary_public_id?: string
          audio_url?: string
          artwork_url?: string | null
          duration?: number
          genre?: string | null
          release_date?: string | null
          track_number?: number | null
          source?: string
          license_name?: string | null
          attribution?: string | null
          is_explicit?: boolean
          play_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "songs_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "songs_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          }
        ]
      }
      playlists: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          artwork_url: string | null
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          artwork_url?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          artwork_url?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
      playlist_songs: {
        Row: {
          id: string
          playlist_id: string
          song_id: string
          position: number
          added_at: string
        }
        Insert: {
          id?: string
          playlist_id: string
          song_id: string
          position: number
          added_at?: string
        }
        Update: {
          id?: string
          playlist_id?: string
          song_id?: string
          position?: number
          added_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "playlist_songs_playlist_id_fkey"
            columns: ["playlist_id"]
            isOneToOne: false
            referencedRelation: "playlists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "playlist_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          }
        ]
      }
      liked_songs: {
        Row: {
          id: string
          user_id: string
          song_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "liked_songs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liked_songs_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          }
        ]
      }
      saved_albums: {
        Row: {
          id: string
          user_id: string
          album_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          album_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          album_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_albums_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_albums_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          }
        ]
      }
      followed_artists: {
        Row: {
          id: string
          user_id: string
          artist_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          artist_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          artist_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "followed_artists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followed_artists_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          }
        ]
      }
      recently_played: {
        Row: {
          id: string
          user_id: string
          song_id: string
          played_at: string
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          played_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          played_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "recently_played_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recently_played_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          }
        ]
      }
      listening_history: {
        Row: {
          id: string
          user_id: string
          song_id: string
          played_at: string
          playback_duration: number | null
          completed: boolean
        }
        Insert: {
          id?: string
          user_id: string
          song_id: string
          played_at?: string
          playback_duration?: number | null
          completed?: boolean
        }
        Update: {
          id?: string
          user_id?: string
          song_id?: string
          played_at?: string
          playback_duration?: number | null
          completed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "listening_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listening_history_song_id_fkey"
            columns: ["song_id"]
            isOneToOne: false
            referencedRelation: "songs"
            referencedColumns: ["id"]
          }
        ]
      }
      user_settings: {
        Row: {
          id: string
          user_id: string
          theme: string
          autoplay: boolean
          explicit_content: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          theme?: string
          autoplay?: boolean
          explicit_content?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          theme?: string
          autoplay?: boolean
          explicit_content?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: {
      song_details: {
        Row: {
          id: string
          title: string
          artist_id: string
          album_id: string | null
          cloudinary_public_id: string
          audio_url: string
          artwork_url: string | null
          duration: number
          genre: string | null
          release_date: string | null
          track_number: number | null
          source: string
          license_name: string | null
          attribution: string | null
          is_explicit: boolean
          play_count: number
          created_at: string
          updated_at: string
          artist_name: string
          artist_image_url: string | null
          album_title: string | null
          album_artwork_url: string | null
          album_release_date: string | null
        }
        Relationships: []
      }
      playlist_details: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          artwork_url: string | null
          is_public: boolean
          created_at: string
          updated_at: string
          song_count: number
          total_duration: number
        }
        Relationships: []
      }
      user_library_stats: {
        Row: {
          user_id: string
          liked_songs_count: number
          playlists_count: number
          saved_albums_count: number
          followed_artists_count: number
        }
        Relationships: []
      }
    }
    Functions: {
      handle_new_user: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      update_updated_at_column: {
        Args: Record<PropertyKey, never>
        Returns: unknown
      }
      is_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      update_songs_search_vector: {
        Args: Record<PropertyKey, never>
        Returns: unknown
      }
      maintain_recently_played_limit: {
        Args: Record<PropertyKey, never>
        Returns: unknown
      }
      increment_play_count: {
        Args: { song_id: string }
        Returns: unknown
      }
    }
    Enums: {}
    CompositeTypes: {}
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Artist = Database['public']['Tables']['artists']['Row']
export type Album = Database['public']['Tables']['albums']['Row']
export type Song = Database['public']['Tables']['songs']['Row']
export type Playlist = Database['public']['Tables']['playlists']['Row']
export type PlaylistSong = Database['public']['Tables']['playlist_songs']['Row']
export type LikedSong = Database['public']['Tables']['liked_songs']['Row']
export type SavedAlbum = Database['public']['Tables']['saved_albums']['Row']
export type FollowedArtist = Database['public']['Tables']['followed_artists']['Row']
export type RecentlyPlayed = Database['public']['Tables']['recently_played']['Row']
export type ListeningHistory = Database['public']['Tables']['listening_history']['Row']
export type UserSettings = Database['public']['Tables']['user_settings']['Row']

export type SongDetails = Database['public']['Views']['song_details']['Row']
export type PlaylistDetails = Database['public']['Views']['playlist_details']['Row']
export type UserLibraryStats = Database['public']['Views']['user_library_stats']['Row']