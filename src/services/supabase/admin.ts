/**
 * Admin Service
 * Admin-only operations for managing users, songs, artists, albums
 */

import { getSupabaseBrowserClient } from './client'
import type { Profile, UserSettings } from '@/types/auth'

export interface AdminUser extends Profile {
  email: string
  settings: UserSettings | null
  stats: {
    liked_songs_count: number
    playlists_count: number
    saved_albums_count: number
    followed_artists_count: number
    recently_played_count: number
  }
  created_at: string
}

export interface AdminSong {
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
  artist_name: string
  album_title: string | null
}

export interface AdminArtist {
  id: string
  name: string
  biography: string | null
  image_url: string | null
  banner_url: string | null
  created_at: string
  songs_count: number
  albums_count: number
}

export interface AdminAlbum {
  id: string
  title: string
  artist_id: string
  artwork_url: string | null
  release_date: string | null
  description: string | null
  created_at: string
  artist_name: string
  songs_count: number
}

export interface DashboardStats {
  total_users: number
  total_songs: number
  total_artists: number
  total_albums: number
  total_plays: number
  new_users_today: number
  new_songs_today: number
}

/**
 * Get all users with stats (admin only)
 */
export async function getAdminUsers(page = 1, limit = 20, search = ''): Promise<{ users: AdminUser[]; total: number }> {
  const supabase = getSupabaseBrowserClient()
  const offset = (page - 1) * limit
  const term = search.replace(/[,()%]/g, ' ').trim()

  // admin_list_users (supabase/admin.sql) adds emails and activity counts
  const rpc = await (supabase.rpc as any)('admin_list_users', { p_search: term, p_limit: limit, p_offset: offset })
  if (!rpc.error) {
    const rows: any[] = rpc.data || []
    return { users: rows.map((r) => r.user_data as AdminUser), total: Number(rows[0]?.total_count || 0) }
  }
  if (rpc.error.code !== 'PGRST202') throw new Error(rpc.error.message)

  // Function not installed yet: show the public profile fields only
  let query = supabase
    .from('profiles')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (term) query = query.or(`username.ilike.%${term}%,full_name.ilike.%${term}%`)

  const { data, error, count } = await query
  if (error) throw new Error(error.message)

  const users = (data || []).map((u: any) => ({
    ...u,
    email: '',
    settings: null,
    stats: { liked_songs_count: 0, playlists_count: 0, saved_albums_count: 0, followed_artists_count: 0, recently_played_count: 0 },
  })) as AdminUser[]

  return { users, total: count || 0 }
}

const SETUP_HINT = 'Run supabase/admin.sql in the Supabase SQL Editor first.'

/**
 * Toggle admin status for a user
 */
export async function toggleAdminStatus(userId: string, isAdmin: boolean): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await (supabase.from('profiles') as any)
    .update({ is_admin: isAdmin })
    .eq('id', userId)
    .select('id')

  if (error) throw new Error(error.message)
  // Without the admin policy the update silently changes nothing
  if (!data?.length) throw new Error(SETUP_HINT)
}

/**
 * Delete a user (admin only)
 */
export async function deleteUser(userId: string): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await (supabase.rpc as any)('admin_delete_user', { p_user_id: userId })

  if (error) throw new Error(error.code === 'PGRST202' ? SETUP_HINT : error.message)
}

/**
 * Get all songs with details (admin)
 */
export async function getAdminSongs(page = 1, limit = 20, search = ''): Promise<{ songs: AdminSong[]; total: number }> {
  const supabase = getSupabaseBrowserClient()

  const offset = (page - 1) * limit

  let query = supabase
    .from('song_details')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.or(`title.ilike.%${search}%,artist_name.ilike.%${search}%,album_title.ilike.%${search}%`)
  }

  const { data, error, count } = await query

  if (error) throw new Error(error.message)

  return { songs: data as AdminSong[] || [], total: count || 0 }
}

/**
 * Create a new song
 */
export async function createSong(song: Omit<AdminSong, 'id' | 'created_at' | 'artist_name' | 'album_title' | 'play_count'>): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await (supabase.from('songs') as any).insert(song)

  if (error) throw new Error(error.message)
}

/**
 * Update a song
 */
export async function updateSong(id: string, updates: Partial<AdminSong>): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await (supabase.from('songs') as any).update(updates).eq('id', id)

  if (error) throw new Error(error.message)
}

/**
 * Delete a song (the caller also removes its Cloudinary file)
 */
export async function deleteSong(id: string): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase
    .from('songs')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

/**
 * Get all artists (admin)
 */
export async function getAdminArtists(page = 1, limit = 20, search = ''): Promise<{ artists: AdminArtist[]; total: number }> {
  const supabase = getSupabaseBrowserClient()

  const offset = (page - 1) * limit

  let query = supabase
    .from('artists')
    .select(`
      *,
      songs(count),
      albums(count)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  const { data, error, count } = await query

  if (error) throw new Error(error.message)

  const artists: AdminArtist[] = (data || []).map(a => ({
    ...a,
    songs_count: a.songs?.[0]?.count || 0,
    albums_count: a.albums?.[0]?.count || 0,
  }))

  return { artists, total: count || 0 }
}

/**
 * Create artist
 */
export async function createArtist(artist: Omit<AdminArtist, 'id' | 'created_at' | 'songs_count' | 'albums_count'>): Promise<AdminArtist> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase
    .from('artists')
    .insert(artist)
    .select()
    .single()

  if (error) throw new Error(error.message)

  return { ...data, songs_count: 0, albums_count: 0 }
}

/**
 * Update artist
 */
export async function updateArtist(id: string, updates: Partial<AdminArtist>): Promise<AdminArtist> {
  const supabase = getSupabaseBrowserClient()

  // The counts are worked out for display, they are not columns
  const { songs_count: _songs, albums_count: _albums, ...fields } = updates
  const { data, error } = await supabase
    .from('artists')
    .update(fields)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)

  return data as unknown as AdminArtist
}

/**
 * Delete artist
 */
export async function deleteArtist(id: string): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase
    .from('artists')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

/**
 * Get all albums (admin)
 */
export async function getAdminAlbums(page = 1, limit = 20, search = ''): Promise<{ albums: AdminAlbum[]; total: number }> {
  const supabase = getSupabaseBrowserClient()

  const offset = (page - 1) * limit

  let query = supabase
    .from('albums')
    .select(`
      *,
      artists!inner(name),
      songs(count)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (search) {
    query = query.ilike('title', `%${search}%`)
  }

  const { data, error, count } = await query

  if (error) throw new Error(error.message)

  const albums: AdminAlbum[] = (data || []).map(a => ({
    ...a,
    artist_name: (a as any).artists?.name,
    songs_count: a.songs?.[0]?.count || 0,
  }))

  return { albums, total: count || 0 }
}

/**
 * Create album
 */
export async function createAlbum(album: Omit<AdminAlbum, 'id' | 'created_at' | 'artist_name' | 'songs_count'>): Promise<AdminAlbum> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase
    .from('albums')
    .insert(album)
    .select(`
      *,
      artists!inner(name)
    `)
    .single()

  if (error) throw new Error(error.message)

  return {
    ...data,
    artist_name: (data as any).artists?.name,
    songs_count: 0,
  }
}

/**
 * Update album
 */
export async function updateAlbum(id: string, updates: Partial<AdminAlbum>): Promise<AdminAlbum> {
  const supabase = getSupabaseBrowserClient()

  const { artist_name: _artist, songs_count: _songs, ...fields } = updates
  const { data, error } = await supabase
    .from('albums')
    .update(fields)
    .eq('id', id)
    .select(`
      *,
      artists!inner(name)
    `)
    .single()

  if (error) throw new Error(error.message)

  return {
    ...data,
    artist_name: (data as any).artists?.name,
    songs_count: 0,
  }
}

/**
 * Delete album
 */
export async function deleteAlbum(id: string): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase
    .from('albums')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

/**
 * Get dashboard statistics
 */
export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseBrowserClient()

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayISO = today.toISOString()

  const [
    { count: total_users },
    { count: total_songs },
    { count: total_artists },
    { count: total_albums },
    { data: playsData },
    { count: new_users_today },
    { count: new_songs_today },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('songs').select('*', { count: 'exact', head: true }),
    supabase.from('artists').select('*', { count: 'exact', head: true }),
    supabase.from('albums').select('*', { count: 'exact', head: true }),
    supabase.from('songs').select('play_count'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', todayISO),
    supabase.from('songs').select('*', { count: 'exact', head: true }).gte('created_at', todayISO),
  ])

  const total_plays = playsData?.reduce((sum, s) => sum + (s.play_count || 0), 0) || 0

  return {
    total_users: total_users || 0,
    total_songs: total_songs || 0,
    total_artists: total_artists || 0,
    total_albums: total_albums || 0,
    total_plays,
    new_users_today: new_users_today || 0,
    new_songs_today: new_songs_today || 0,
  }
}