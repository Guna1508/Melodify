/**
 * Supabase Authentication Helpers
 */

import { getSupabaseBrowserClient } from './client'
import type { AuthError, AuthUser } from '@/types/auth'
import type { Session } from '@supabase/supabase-js'

export interface AuthResponse {
  user: AuthUser | null
  session: Session | null
  error: AuthError | null
}

export async function signUp(
  email: string,
  password: string,
  username: string,
  fullName?: string
): Promise<AuthResponse> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username,
        full_name: fullName,
      },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  return {
    user: data.user as AuthUser | null,
    session: data.session,
    error: error ? { message: error.message, status: error.status } : null,
  }
}

export async function signInWithOAuth(provider: 'google' | 'github'): Promise<void> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  if (error) throw error
}

export async function signOut(scope: 'global' | 'local' = 'global'): Promise<void> {
  const supabase = getSupabaseBrowserClient()
  const { error } = await supabase.auth.signOut({ scope })
  if (error) throw error
}

export async function resetPassword(email: string): Promise<AuthError | null> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  return error ? { message: error.message, status: error.status } : null
}

export async function updatePassword(password: string): Promise<AuthError | null> {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase.auth.updateUser({ password })

  return error ? { message: error.message, status: error.status } : null
}

export async function getSession() {
  const supabase = getSupabaseBrowserClient()

  const { data } = await supabase.auth.getSession()
  return data.session
}

export async function getUser() {
  const supabase = getSupabaseBrowserClient()

  const { data } = await supabase.auth.getUser()
  return data.user
}

export async function refreshSession() {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.auth.refreshSession()
  if (error) throw error
  return data.session
}

export function onAuthStateChange(callback: (event: string, session: Session | null) => void) {
  const supabase = getSupabaseBrowserClient()

  return supabase.auth.onAuthStateChange(callback)
}

export async function updateUserProfile(data: { username?: string; full_name?: string; avatar_url?: string }) {
  const supabase = getSupabaseBrowserClient()

  const { error } = await supabase.auth.updateUser({ data })
  if (error) throw error
}