/**
 * Admin Sync Edge Function
 * Bulk import songs/artists/albums from external sources or CSV
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { verifyJWT, isAdmin, createSupabaseClient } from '../_shared/auth.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface SyncRequest {
  artists?: Array<{
    name: string
    biography?: string
    image_url?: string
    banner_url?: string
  }>
  albums?: Array<{
    title: string
    artist_id: string
    artwork_url?: string
    release_date?: string
    description?: string
  }>
  songs?: Array<{
    title: string
    artist_id: string
    album_id?: string
    cloudinary_public_id: string
    audio_url: string
    artwork_url?: string
    duration: number
    genre?: string
    release_date?: string
    track_number?: number
    source?: string
    license_name?: string
    attribution?: string
    is_explicit?: boolean
  }>
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const jwt = authHeader.replace('Bearer ', '')
    const user = await verifyJWT(jwt)
    if (!user) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const admin = await isAdmin(user.id)
    if (!admin) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body: SyncRequest = await req.json()
    const supabase = createSupabaseClient(jwt)

    const results = {
      artists: { created: 0, errors: [] as string[] },
      albums: { created: 0, errors: [] as string[] },
      songs: { created: 0, errors: [] as string[] },
    }

    // Sync Artists
    if (body.artists && body.artists.length > 0) {
      for (const artist of body.artists) {
        try {
          const { error } = await supabase.from('artists').insert({
            name: artist.name,
            biography: artist.biography,
            image_url: artist.image_url,
            banner_url: artist.banner_url,
          })
          if (error) throw error
          results.artists.created++
        } catch (error) {
          results.artists.errors.push(`${artist.name}: ${error.message}`)
        }
      }
    }

    // Sync Albums
    if (body.albums && body.albums.length > 0) {
      for (const album of body.albums) {
        try {
          const { error } = await supabase.from('albums').insert({
            title: album.title,
            artist_id: album.artist_id,
            artwork_url: album.artwork_url,
            release_date: album.release_date,
            description: album.description,
          })
          if (error) throw error
          results.albums.created++
        } catch (error) {
          results.albums.errors.push(`${album.title}: ${error.message}`)
        }
      }
    }

    // Sync Songs
    if (body.songs && body.songs.length > 0) {
      for (const song of body.songs) {
        try {
          const { error } = await supabase.from('songs').insert({
            title: song.title,
            artist_id: song.artist_id,
            album_id: song.album_id,
            cloudinary_public_id: song.cloudinary_public_id,
            audio_url: song.audio_url,
            artwork_url: song.artwork_url,
            duration: song.duration,
            genre: song.genre,
            release_date: song.release_date,
            track_number: song.track_number,
            source: song.source || 'cloudinary',
            license_name: song.license_name,
            attribution: song.attribution,
            is_explicit: song.is_explicit || false,
          })
          if (error) throw error
          results.songs.created++
        } catch (error) {
          results.songs.errors.push(`${song.title}: ${error.message}`)
        }
      }
    }

    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Admin sync error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})