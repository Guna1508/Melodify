/**
 * Playlist Page: play, share, and for the owner edit, reorder, remove and delete
 */

import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ChevronDown, ChevronUp, ListMusic, Pencil, Play, Share2, Shuffle, Trash2 } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { ConfirmModal } from '@/components/common/Modal'
import { TrackList } from '@/components/music/TrackList'
import { Empty, Loading } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { fetchPlaylist, fetchPlaylistTracks, swapPlaylistSongs } from '@/services/music/catalog'
import { deletePlaylist, getProfile, removeSongFromPlaylist } from '@/services/supabase/database'
import { useAuthStore } from '@/stores/authStore'
import { useUIStore } from '@/stores/uiStore'
import { formatDuration } from '@/utils/formatters'
import { share, shuffled, toast, toastError } from '@/utils/actions'

export function Playlist() {
  const { id } = useParams<{ id: string }>()
  const userId = useAuthStore((s) => s.user?.id)
  const openModal = useUIStore((s) => s.openModal)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { playAll } = useQueue()
  const [confirming, setConfirming] = useState(false)

  const playlist = useQuery({ queryKey: ['playlist', id], queryFn: () => fetchPlaylist(id!), enabled: !!id })
  const tracks = useQuery({ queryKey: ['playlist-tracks', id], queryFn: () => fetchPlaylistTracks(id!), enabled: !!id })
  const ownerId = playlist.data?.userId
  const owner = useQuery({ queryKey: ['profile', ownerId], queryFn: () => getProfile(ownerId!), enabled: !!ownerId })

  if (playlist.isLoading) return <Loading />
  const isOwner = userId === ownerId
  // The database view does not hide private playlists, so check here as well
  if (!playlist.data || (!playlist.data.isPublic && !isOwner)) {
    return <Empty title="Playlist not found" hint="It may be private or deleted."><Link to="/library" className="text-brand-green">Your library</Link></Empty>
  }

  const { name, description, artworkUrl, isPublic } = playlist.data
  const songs = tracks.data ?? []
  const cover = artworkUrl || songs[0]?.artworkUrl

  const change = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action()
      await queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).includes('playlist') })
      if (done) toast(done)
    } catch (error) {
      toastError('Could not update the playlist')(error)
    }
  }

  const move = (from: number, to: number) => {
    const ids = songs.map((s) => s.id)
    ids.splice(to, 0, ...ids.splice(from, 1))
    change(() => swapPlaylistSongs(id!, ids))
  }

  const remove = async () => {
    try {
      await deletePlaylist(id!)
      await queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0]).includes('playlists') })
      toast('Playlist deleted', name)
      navigate('/library')
    } catch (error) {
      toastError('Could not delete the playlist')(error)
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
        {cover ? (
          <Avatar src={cover} alt={name} shape="square" className="w-52 h-52 flex-shrink-0 shadow-elevation-3" />
        ) : (
          <div className="w-52 h-52 flex-shrink-0 rounded-lg bg-surface-highlight flex items-center justify-center"><ListMusic className="h-16 w-16 text-text-tertiary" /></div>
        )}
        <div className="min-w-0 text-center sm:text-left">
          <p className="text-caption text-text-tertiary uppercase">{isPublic ? 'Public playlist' : 'Private playlist'}</p>
          <h1 className="text-heading-xl text-text-primary break-words">{name}</h1>
          {description && <p className="text-body-sm text-text-tertiary mt-1 max-w-2xl">{description}</p>}
          <p className="text-body-sm text-text-secondary mt-1">
            {ownerId && <Link to={`/profile/${ownerId}`} className="font-medium hover:underline">{owner.data?.username ?? '…'}</Link>}
            {` • ${songs.length} ${songs.length === 1 ? 'song' : 'songs'}, ${formatDuration(songs.reduce((sum, t) => sum + t.duration, 0))}`}
          </p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
            <Button onClick={() => playAll(songs)} disabled={!songs.length}><Play className="h-5 w-5" /> Play</Button>
            <Button variant="secondary" onClick={() => playAll(shuffled(songs))} disabled={!songs.length}><Shuffle className="h-5 w-5" /> Shuffle</Button>
            <Button variant="ghost" onClick={() => share(name, `/playlist/${id}`)}><Share2 className="h-5 w-5" /> Share</Button>
            {isOwner && (
              <>
                <Button variant="ghost" onClick={() => openModal('playlist-form', { playlist: playlist.data })}><Pencil className="h-5 w-5" /> Edit</Button>
                <Button variant="ghost" onClick={() => setConfirming(true)}><Trash2 className="h-5 w-5" /> Delete</Button>
              </>
            )}
          </div>
        </div>
      </header>

      {tracks.isLoading ? <Loading /> : songs.length ? (
        <TrackList
          tracks={songs}
          showAlbum
          extraItems={
            isOwner
              ? (song, index) => [
                  { label: 'Move up', icon: <ChevronUp className="h-4 w-4" />, disabled: index === 0, onClick: () => move(index, index - 1) },
                  { label: 'Move down', icon: <ChevronDown className="h-4 w-4" />, disabled: index === songs.length - 1, onClick: () => move(index, index + 1) },
                  { label: 'Remove from playlist', icon: <Trash2 className="h-4 w-4" />, variant: 'danger', onClick: () => change(() => removeSongFromPlaylist(id!, song.id), 'Removed from playlist') },
                ]
              : undefined
          }
        />
      ) : (
        <Empty title="This playlist is empty" hint={isOwner ? 'Use "Add to playlist" in any song\'s menu.' : undefined}>
          {isOwner && <Link to="/search" className="text-brand-green">Find songs</Link>}
        </Empty>
      )}

      <ConfirmModal isOpen={confirming} onClose={() => setConfirming(false)} title="Delete playlist" message={`Delete "${name}"? This cannot be undone.`} confirmLabel="Delete" variant="danger" onConfirm={remove} />
    </div>
  )
}
