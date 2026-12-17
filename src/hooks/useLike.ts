/**
 * Like / unlike a song for the signed-in user
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchLikedSongs, toggleLike } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { heartRain } from '@/utils/heartRain'

export function useLike(songId: string | undefined) {
  const userId = useAuthStore((s) => s.user?.id)
  const queryClient = useQueryClient()
  const { data: liked } = useQuery({
    queryKey: ['liked-songs', userId],
    queryFn: () => fetchLikedSongs(userId!),
    enabled: !!userId,
  })
  const { mutate } = useMutation({
    mutationFn: () => toggleLike(userId!, songId!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['liked-songs'] }),
    onError: (err: Error) => useUIStore.getState().addToast({ type: 'error', title: 'Could not update Liked Songs', message: err.message }),
  })
  const isLiked = !!liked?.some((s) => s.id === songId)
  return {
    isLiked,
    toggle: () => {
      if (!userId || !songId) return
      if (!isLiked) heartRain()
      mutate()
    },
  }
}
