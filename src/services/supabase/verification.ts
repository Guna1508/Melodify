/**
 * Email-verified sign-in: a password alone never signs anyone in.
 * The password is checked without keeping a session, then a link is emailed.
 * supabase/strict_auth.sql enforces the same rule in the database.
 */

import { createClient } from '@supabase/supabase-js'
import type { Session } from '@supabase/supabase-js'
import { getSupabaseBrowserClient } from './client'

export const RETURN_TO_KEY = 'melodify_after_login'
export const callbackUrl = () => `${window.location.origin}/auth/callback`

/** True when the session was opened by something more than a password */
export function isEmailVerified(session: Session | null): boolean {
  if (!session) return false
  try {
    const payload = JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    const methods: { method?: string }[] = payload.amr ?? []
    return methods.some(({ method }) => !!method && !['password', 'token_refresh', 'anonymous'].includes(method))
  } catch {
    return false
  }
}

// Holds nothing on disk, so the app never sees this password-only session
let checker: ReturnType<typeof createClient> | null = null

async function checkPassword(email: string, password: string) {
  checker ??= createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'melodify_password_check' },
  })
  const { error } = await checker.auth.signInWithPassword({ email, password })
  // Right password but never confirmed: the emailed link confirms the address too
  if (error && error.code !== 'email_not_confirmed') throw error
  if (!error) await checker.auth.signOut({ scope: 'local' })
}

export async function sendSignInLink(email: string) {
  const { error } = await getSupabaseBrowserClient().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: callbackUrl() },
  })
  if (!error) return
  if (error.status === 429) throw new Error('Too many emails requested. Wait a minute, then try again.')
  throw error
}

export async function requestSignInLink(email: string, password: string) {
  await checkPassword(email, password)
  await sendSignInLink(email)
}
