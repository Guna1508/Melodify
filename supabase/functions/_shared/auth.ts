/**
 * Shared Auth Utilities for Edge Functions
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabaseUrl = Deno.env.get('SUPABASE_URL')!
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

export async function verifyJWT(jwt: string): Promise<{ id: string; email: string } | null> {
  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    const { data, error } = await supabase.auth.getUser(jwt)
    if (error || !data.user) return null
    return { id: data.user.id, email: data.user.email! }
  } catch {
    return null
  }
}

export async function getUserFromRequest(req: Request): Promise<{ id: string; email: string } | null> {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) return null
  const jwt = authHeader.replace('Bearer ', '')
  return verifyJWT(jwt)
}

export function createSupabaseClient(jwt?: string) {
  return createClient(supabaseUrl, supabaseServiceKey, {
    global: {
      headers: jwt ? { Authorization: `Bearer ${jwt}` } : {},
    },
  })
}

export async function isAdmin(userId: string): Promise<boolean> {
  const supabase = createClient(supabaseUrl, supabaseServiceKey)
  const { data } = await supabase.rpc('is_admin')
  return data === true
}