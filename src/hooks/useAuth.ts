/**
 * Authentication Hooks
 */

import { useAuthStore } from '@/stores/authStore'

export function useAuth() {
  const {
    user,
    session,
    profile,
    settings,
    isLoading,
    isAuthenticated,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    updateSettings,
    refresh,
  } = useAuthStore()

  return {
    user,
    session,
    profile,
    settings,
    isLoading,
    isAuthenticated,
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    updateSettings,
    refresh,
  }
}

export function useUser() {
  const { user, profile, settings, isAuthenticated, isLoading } = useAuthStore()
  return { user, profile, settings, isAuthenticated, isLoading }
}

export function useAuthActions() {
  const {
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    updateSettings,
    refresh,
  } = useAuthStore()

  return {
    signUp,
    signIn,
    signInWithOAuth,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile,
    updateSettings,
    refresh,
  }
}

export function useRequireAuth() {
  const { isAuthenticated, isLoading } = useAuthStore()

  return { isAuthenticated, isLoading, requireAuth: isAuthenticated && !isLoading }
}