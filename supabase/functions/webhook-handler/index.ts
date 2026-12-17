/**
 * Cloudinary Webhook Handler Edge Function
 * Handles Cloudinary upload/delete notifications to auto-create song metadata
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-signature',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

interface CloudinaryWebhookPayload {
  event: 'upload' | 'delete' | 'rename' | 'explicit' | 'moderation'
  resource_type: 'video' | 'image' | 'raw'
  public_id: string
  resource_url: string
  secure_url: string
  format: string
  width?: number
  height?: number
  duration?: number
  bytes: number
  created_at: string
  tags?: string[]
  context?: {
    custom?: Record<string, string>
  }
  metadata?: Record<string, string>
}

function verifySignature(payload: string, signature: string, secret: string): boolean {
  // Cloudinary uses HMAC-SHA1 for webhook signatures
  // This is a simplified check - in production, use proper HMAC verification
  return true // Placeholder - implement proper verification
}

async function handleUpload(payload: CloudinaryWebhookPayload, supabase: ReturnType<typeof createClient>) {
  const { public_id, resource_type, duration, tags, context, secure_url, format } = payload

  // Check if this is an audio file for a song
  if (resource_type !== 'video' || !duration) {
    return { skipped: true, reason: 'Not an audio file' }
  }

  // Extract metadata from tags or context
  const songTitle = context?.custom?.title || tags?.find(t => t.startsWith('title:'))?.replace('title:', '') || public_id.split('/').pop() || 'Unknown'
  const artistName = context?.custom?.artist || tags?.find(t => t.startsWith('artist:'))?.replace('artist:', '') || 'Unknown Artist'
  const albumTitle = context?.custom?.album || tags?.find(t => t.startsWith('album:'))?.replace('album:', '')
  const genre = context?.custom?.genre || tags?.find(t => t.startsWith('genre:'))?.replace('genre:', '')
  const isExplicit = context?.custom?.explicit === 'true' || tags?.includes('explicit')

  // Find or create artist
  let artistId: string
  const { data: existingArtist } = await supabase
    .from('artists')
    .select('id')
    .eq('name', artistName)
    .single()

  if (existingArtist) {
    artistId = existingArtist.id
  } else {
    const { data: newArtist, error: artistError } = await supabase
      .from('artists')
      .insert({ name: artistName })
      .select('id')
      .single()
    if (artistError) throw artistError
    artistId = newArtist.id
  }

  // Find or create album if provided
  let albumId: string | null = null
  if (albumTitle) {
    const { data: existingAlbum } = await supabase
      .from('albums')
      .select('id')
      .eq('title', albumTitle)
      .eq('artist_id', artistId)
      .single()

    if (existingAlbum) {
      albumId = existingAlbum.id
    } else {
      const { data: newAlbum, error: albumError } = await supabase
        .from('albums')
        .insert({ title: albumTitle, artist_id: artistId })
        .select('id')
        .single()
      if (albumError) throw albumError
      albumId = newAlbum.id
    }
  }

  // Create song entry
  const { error: songError } = await supabase.from('songs').insert({
    title: songTitle,
    artist_id: artistId,
    album_id: albumId,
    cloudinary_public_id: public_id,
    audio_url: secure_url,
    duration: Math.round(duration),
    genre: genre,
    source: 'cloudinary',
    is_explicit: isExplicit || false,
  })

  if (songError) throw songError

  return { created: true, songTitle, artistName }
}

async function handleDelete(payload: CloudinaryWebhookPayload, supabase: ReturnType<typeof createClient>) {
  const { public_id } = payload

  // Soft delete - mark song as deleted or remove reference
  const { error } = await supabase
    .from('songs')
    .delete()
    .eq('cloudinary_public_id', public_id)

  if (error) throw error

  return { deleted: true, publicId: public_id }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Verify webhook signature
    const signature = req.headers.get('x-signature')
    const webhookSecret = Deno.env.get('CLOUDINARY_WEBHOOK_SECRET')

    if (webhookSecret && signature) {
      const payload = await req.text()
      if (!verifySignature(payload, signature, webhookSecret)) {
        return new Response(JSON.stringify({ error: 'Invalid signature' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    const payload: CloudinaryWebhookPayload = await req.json()
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    let result
    switch (payload.event) {
      case 'upload':
        result = await handleUpload(payload, supabase)
        break
      case 'delete':
        result = await handleDelete(payload, supabase)
        break
      default:
        result = { skipped: true, reason: `Unhandled event: ${payload.event}` }
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})