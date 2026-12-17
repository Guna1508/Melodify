/**
 * Signs a direct browser-to-Cloudinary upload. Admins only.
 * The API secret stays here; the browser only receives a one-time signature.
 * Self-contained so it can be pasted into the Supabase dashboard editor.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// The server, not the caller, decides where files go and what types are allowed
const KINDS = {
  audio: { folder: 'melodify/audio/songs', formats: 'mp3,wav,m4a,aac,ogg,flac' },
  image: { folder: 'melodify/artwork', formats: 'jpg,jpeg,png,webp' },
}

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

async function sha1(text: string) {
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}

async function isAdmin(authorization: string) {
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authorization } },
  })
  const { data } = await supabase.auth.getUser(authorization.replace('Bearer ', ''))
  if (!data.user) return false
  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', data.user.id).single()
  return profile?.is_admin === true
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })

  try {
    if (!(await isAdmin(req.headers.get('Authorization') ?? ''))) return reply(403, { error: 'Admins only' })

    const { kind } = await req.json()
    const target = KINDS[kind as keyof typeof KINDS]
    if (!target) return reply(400, { error: 'kind must be "audio" or "image"' })

    const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME')
    const apiKey = Deno.env.get('CLOUDINARY_API_KEY')
    const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET')
    if (!cloudName || !apiKey || !apiSecret) return reply(500, { error: 'Cloudinary secrets are not set' })

    const publicId = `${target.folder}/${crypto.randomUUID()}`
    const timestamp = Math.floor(Date.now() / 1000)
    // Cloudinary signature: parameters in alphabetical order, then the secret
    const signature = await sha1(
      `allowed_formats=${target.formats}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`
    )

    return reply(200, { cloudName, apiKey, timestamp, signature, publicId, allowedFormats: target.formats })
  } catch (error) {
    console.error('signed-upload:', error)
    return reply(500, { error: 'Could not sign the upload' })
  }
})
