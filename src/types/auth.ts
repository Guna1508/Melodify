/**
 * Authentication Types
 */

import { User, Session } from '@supabase/supabase-js'
import { Profile, UserSettings } from '@/types/database'

// Re-export for convenience
export type { Profile, UserSettings }

export interface AuthUser extends User {
  user_metadata: {
    username?: string
    full_name?: string
    avatar_url?: string
  }
}

export interface AuthState {
  user: AuthUser | null
  session: Session | null
  profile: Profile | null
  settings: UserSettings | null
  isLoading: boolean
  isAuthenticated: boolean
}

export interface AuthActions {
  signUp: (email: string, password: string, username: string) => Promise<AuthError | null>
  signIn: (email: string, password: string) => Promise<AuthError | null>
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<AuthError | null>
  updatePassword: (password: string) => Promise<AuthError | null>
  updateProfile: (data: Partial<Profile>) => Promise<AuthError | null>
  updateSettings: (data: Partial<UserSettings>) => Promise<AuthError | null>
  refreshSession: () => Promise<void>
}

export interface AuthError {
  message: string
  status?: number
}

export type AuthProvider = 'email' | 'google' | 'github'

export interface OAuthRedirectUrls {
  google: string
  github: string
}