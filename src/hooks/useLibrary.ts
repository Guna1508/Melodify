/**
 * Save albums and follow artists for the signed-in user
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchFollowedArtists, fetchSavedAlbums, toggleFollowArtist, toggleSaveAlbum } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import { toastError } from '@/utils/actions'

function useToggle(
  key: string,
  id: string | undefined,
  list: (userId: string) => Promise<{ id: string }[]>,
  toggle: (userId: string, id: string) => Promise<boolean>
) {
  const userId = useAuthStore((s) => s.user?.id)
  const queryClient = useQueryClient()
  const { data } = useQuery({ queryKey: [key, userId], queryFn: () => list(userId!), enabled: !!userId })
  const { mutate, isPending } = useMutation({
    mutationFn: () => toggle(userId!, id!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [key] }),
    onError: toastError('Could not update your library'),
  })
  return {
    isOn: !!data?.some((item) => item.id === id),
    isPending,
    toggle: () => userId && id && mutate(),
  }
}

export const useSaveAlbum = (albumId: string | undefined) => useToggle('saved-albums', albumId, fetchSavedAlbums, toggleSaveAlbum)
export const useFollowArtist = (artistId: string | undefined) => useToggle('followed-artists', artistId, fetchFollowedArtists, toggleFollowArtist)
