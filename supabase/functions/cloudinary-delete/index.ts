/**
 * Removes a file from Cloudinary. Admins only, and only inside melodify/.
 * Self-contained so it can be pasted into the Supabase dashboard editor.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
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

    const { publicId, resourceType } = await req.json()
    if (typeof publicId !== 'string' || !publicId.startsWith('melodify/') || !["video", "image"].includes(resourceType)) {
      return reply(400, { error: 'Invalid publicId or resourceType' })
    }

    const cloudName = Deno.env.get('CLOUDINARY_CLOUD_NAME')
    const apiKey = Deno.env.get('CLOUDINARY_API_KEY')
    const apiSecret = Deno.env.get('CLOUDINARY_API_SECRET')
    if (!cloudName || !apiKey || !apiSecret) return reply(500, { error: 'Cloudinary secrets are not set' })

    const timestamp = Math.floor(Date.now() / 1000)
    const signature = await sha1(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
    const body = new URLSearchParams({ public_id: publicId, timestamp: String(timestamp), api_key: apiKey, signature })
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`, { method: 'POST', body })

    return reply(res.ok ? 200 : 502, await res.json())
  } catch (error) {
    console.error('cloudinary-delete:', error)
    return reply(500, { error: 'Could not delete the file' })
  }
})
