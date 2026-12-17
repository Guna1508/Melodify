/**
 * Auth Store (Zustand)
 * Authentication state synchronized with Supabase
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { getSupabaseBrowserClient } from '@/services/supabase/client'
import type { AuthState, AuthUser, Profile, UserSettings } from '@/types/auth'
import { signOut as signOutUser, getUser, getSession, onAuthStateChange, refreshSession, signUp } from '@/services/supabase/auth'
import { isEmailVerified, requestSignInLink } from '@/services/supabase/verification'
import { getProfile, getUserSettings, updateProfile as updateProfileRow, updateUserSettings as updateSettingsRow } from '@/services/supabase/database'

interface AuthStore extends AuthState {
  // Actions
  initialize: () => Promise<void>
  signUp: (email: string, password: string, username: string, fullName?: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signInWithOAuth: (provider: 'google' | 'github') => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  updatePassword: (password: string) => Promise<void>
  updateProfile: (data: Partial<Profile>) => Promise<void>
  updateSettings: (data: Partial<UserSettings>) => Promise<void>
  refresh: () => Promise<void>
  setLoading: (loading: boolean) => void
}

const STORAGE_KEY = 'melodify_auth_state'
let listening = false

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      session: null,
      profile: null,
      settings: null,
      isLoading: true,
      isAuthenticated: false,

      // Actions
      initialize: async () => {
        set({ isLoading: true })
        // Sign-outs from another tab, or an expired session
        if (!listening) {
          listening = true
          onAuthStateChange((_event, session) => {
            if (!session) set({ user: null, session: null, profile: null, settings: null, isAuthenticated: false })
            else if (get().user?.id === session.user.id) set({ session })
            // The emailed link was opened in another tab. Deferred: Supabase calls inside this callback deadlock.
            else if (!get().user && !get().isLoading && isEmailVerified(session)) setTimeout(() => get().initialize())
          })
        }

        try {
          const [user, session] = await Promise.all([getUser(), getSession()])

          if (session && !isEmailVerified(session)) {
            await signOutUser()
            set({ user: null, session: null, profile: null, settings: null, isLoading: false, isAuthenticated: false })
          } else if (user && session) {
            const [profile, settings] = await Promise.all([
              getProfile(user.id),
              getUserSettings(user.id),
            ])

            set({
              user: user as AuthUser,
              session,
              profile,
              settings,
              isAuthenticated: true,
              isLoading: false,
            })

          } else {
            set({ isLoading: false, isAuthenticated: false })
          }
        } catch (error) {
          console.error('Auth initialization failed:', error)
          set({ isLoading: false, isAuthenticated: false })
        }
      },

      // Registering never signs in
      signUp: async (email, password, username, fullName) => {
        const { error, session } = await signUp(email, password, username, fullName)
        if (error) throw new Error(error.message)
        // Supabase hands out a session when email confirmation is switched off
        if (session) await signOutUser('local')
      },

      // Signing in is finished by the emailed link, on /auth/callback
      signIn: (email, password) => requestSignInLink(email, password),

      signInWithOAuth: async (provider) => {
        const supabase = getSupabaseBrowserClient()
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        })
        if (error) throw error
      },

      signOut: async () => {
        await signOutUser()
        set({
          user: null,
          session: null,
          profile: null,
          settings: null,
          isAuthenticated: false,
        })
      },

      resetPassword: async (email) => {
        const supabase = getSupabaseBrowserClient()
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })
        if (error) throw error
      },

      updatePassword: async (password) => {
        const supabase = getSupabaseBrowserClient()
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
      },

      updateProfile: async (data) => {
        const { user } = get()
        if (!user) throw new Error('Not authenticated')
        const profile = await updateProfileRow(user.id, data)
        set({ profile })
      },

      updateSettings: async (data) => {
        const { user, settings: before } = get()
        if (!user) throw new Error('Not authenticated')

        // Show the change at once, and put it back if saving fails
        if (before) set({ settings: { ...before, ...data } })
        try {
          set({ settings: await updateSettingsRow(user.id, data as Parameters<typeof updateSettingsRow>[1]) })
        } catch (error) {
          set({ settings: before })
          throw error
        }
      },

      refresh: async () => {
        const { session } = get()
        if (!session) return

        try {
          const newSession = await refreshSession()
          if (newSession) {
            set({ session: newSession })
          }
        } catch {
          // Session expired, user will be signed out by auth state change
        }
      },

      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        // Only persist non-sensitive data
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)