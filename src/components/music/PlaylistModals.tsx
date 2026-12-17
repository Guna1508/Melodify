/**
 * Create / edit a playlist, and add a song to one.
 * Open with openModal('playlist-form', { playlist? }) or openModal('add-to-playlist', { songId }).
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ListMusic, Plus } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { fetchUserPlaylists } from '@/services/music/catalog'
import { addSongToPlaylist, createPlaylist, updatePlaylist } from '@/services/supabase/database'
import { toast, toastError } from '@/utils/actions'
import type { Playlist } from '@/types/music'

export function PlaylistModals() {
  const { modal, closeModal } = useUIStore()
  const data = (modal.data ?? {}) as { playlist?: Playlist; songId?: string }

  if (modal.type === 'playlist-form') {
    return (
      <Modal isOpen onClose={closeModal} title={data.playlist ? 'Edit playlist' : 'New playlist'}>
        <PlaylistForm playlist={data.playlist} songId={data.songId} />
      </Modal>
    )
  }
  if (modal.type === 'add-to-playlist' && data.songId) {
    return (
      <Modal isOpen onClose={closeModal} title="Add to playlist">
        <AddToPlaylist songId={data.songId} />
      </Modal>
    )
  }
  return null
}

function PlaylistForm({ playlist, songId }: { playlist?: Playlist; songId?: string }) {
  const userId = useAuthStore((s) => s.user?.id)
  const closeModal = useUIStore((s) => s.closeModal)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [name, setName] = useState(playlist?.name ?? '')
  const [description, setDescription] = useState(playlist?.description ?? '')
  const [isPublic, setIsPublic] = useState(playlist?.isPublic ?? true)
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!userId || !name.trim()) return
    setBusy(true)
    try {
      const fields = { name: name.trim(), description: description.trim() || null, is_public: isPublic }
      const saved = playlist
        ? await updatePlaylist(playlist.id, fields)
        : await createPlaylist({ ...fields, user_id: userId, artwork_url: null })
      if (songId && saved) await addSongToPlaylist(saved.id, songId)
      await queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).includes('playlist') })
      toast(playlist ? 'Playlist saved' : 'Playlist created', fields.name)
      closeModal()
      if (!playlist && !songId && saved) navigate(`/playlist/${saved.id}`)
    } catch (error) {
      toastError('Could not save playlist')(error)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 pt-2">
      <label className="block text-body-sm text-text-secondary">
        Name
        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required autoFocus className="mt-1" />
      </label>
      <label className="block text-body-sm text-text-secondary">
        Description
        <Input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} className="mt-1" />
      </label>
      <label className="flex items-center gap-2 text-body-sm text-text-secondary">
        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-brand-green" />
        Public (other listeners can find it)
      </label>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={closeModal}>Cancel</Button>
        <Button type="submit" loading={busy} disabled={!name.trim()}>{playlist ? 'Save' : 'Create'}</Button>
      </div>
    </form>
  )
}

function AddToPlaylist({ songId }: { songId: string }) {
  const userId = useAuthStore((s) => s.user?.id)
  const { openModal, closeModal } = useUIStore()
  const queryClient = useQueryClient()
  const { data: playlists, isLoading } = useQuery({
    queryKey: ['user-playlists', userId],
    queryFn: () => fetchUserPlaylists(userId!),
    enabled: !!userId,
  })

  const add = async (playlist: Playlist) => {
    try {
      await addSongToPlaylist(playlist.id, songId)
      await queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).includes('playlist') })
      toast('Added to playlist', playlist.name)
      closeModal()
    } catch (error) {
      if ((error as { code?: string }).code === '23505') toast('Already in that playlist', playlist.name)
      else toastError('Could not add the song')(error)
    }
  }

  return (
    <div className="space-y-2 pt-2">
      <Button variant="secondary" className="w-full" onClick={() => openModal('playlist-form', { songId })}>
        <Plus className="h-4 w-4" /> New playlist
      </Button>
      {isLoading && <p className="text-body-sm text-text-tertiary py-4 text-center">Loading your playlists…</p>}
      {playlists?.length === 0 && <p className="text-body-sm text-text-tertiary py-4 text-center">You have no playlists yet.</p>}
      <div className="max-h-72 overflow-y-auto">
        {playlists?.map((playlist) => (
          <button
            key={playlist.id}
            type="button"
            onClick={() => add(playlist)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-surface-overlay"
          >
            <ListMusic className="h-5 w-5 text-text-tertiary" />
            <span className="flex-1 truncate text-text-primary">{playlist.name}</span>
            <span className="text-body-sm text-text-tertiary">{playlist.songCount} songs</span>
          </button>
        ))}
      </div>
    </div>
  )
}
