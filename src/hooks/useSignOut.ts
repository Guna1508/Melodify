/**
 * Sign out and forget this listener's queue and cached data
 */

import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { usePlayerStore } from '@/stores/playerStore'
import { useUIStore } from '@/stores/uiStore'
import { toastError } from '@/utils/actions'

export function useSignOut() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const signOut = useAuthStore((s) => s.signOut)

  return async () => {
    try {
      usePlayerStore.getState().clearQueue()
      useUIStore.getState().clearSearchQuery()
      localStorage.removeItem('melodify_recent_searches')
      await signOut()
      queryClient.clear()
      navigate('/login')
    } catch (error) {
      toastError('Could not sign out')(error)
    }
  }
}
