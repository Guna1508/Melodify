/**
 * Admin Songs Management
 */

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Music } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/common/Modal'
import { formatDuration } from '@/utils/formatters'
import { getAdminSongs, createSong, updateSong, deleteSong } from '@/services/supabase/admin'
import { MediaField } from '@/components/admin/MediaField'
import { uploadMedia, deleteMedia } from '@/services/cloudinary/upload'
import { getAdminArtists, getAdminAlbums } from '@/services/supabase/admin'
import type { AdminSong, AdminArtist, AdminAlbum } from '@/services/supabase/admin'
import { useUIStore } from '@/stores/uiStore'
import { panel, PageBanner, SearchBar, EmptyState, Pager, RowActions, PlayCover, usePreview } from '@/components/admin/Catalog'

export function Songs() {
  const [songs, setSongs] = useState<AdminSong[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(20)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [selectedSong, setSelectedSong] = useState<AdminSong | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [showCreateModal, setShowCreateModal] = useState(() => searchParams.has('new'))
  useEffect(() => {
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])
  const [artists, setArtists] = useState<AdminArtist[]>([])
  const [albums, setAlbums] = useState<AdminAlbum[]>([])
  const { addToast } = useUIStore()
  const { player, playingId, toggle } = usePreview()

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    artist_id: '',
    album_id: '',
    genre: '',
    release_date: '',
    track_number: '',
    duration: '',
    is_explicit: false,
    audio_url: '',
    artwork_url: '',
  })
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [progress, setProgress] = useState<{ audio?: number; cover?: number }>({})
  const [submitting, setSubmitting] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)


  useEffect(() => {
    loadSongs()
    loadArtistsAndAlbums()
  }, [page, search])

  const loadSongs = async () => {
    try {
      setLoading(true)
      const data = await getAdminSongs(page, limit, search)
      setSongs(data.songs)
      setTotal(data.total)
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to load songs', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const loadArtistsAndAlbums = async () => {
    try {
      const [artistsData, albumsData] = await Promise.all([
        getAdminArtists(1, 500),
        getAdminAlbums(1, 500),
      ])
      setArtists(artistsData.artists)
      setAlbums(albumsData.albums)
    } catch (err) {
      console.error('Failed to load artists/albums:', err)
    }
  }


  // Fill in the duration from the audio file or link
  useEffect(() => {
    const source = audioFile ? URL.createObjectURL(audioFile) : formData.audio_url
    if (!source) return
    const audio = new Audio()
    audio.preload = 'metadata'
    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration)) {
        setFormData(prev => ({ ...prev, duration: String(Math.round(audio.duration)) }))
      }
    }
    audio.src = source
    return () => {
      audio.onloadedmetadata = null
      if (audioFile) URL.revokeObjectURL(source)
    }
  }, [formData.audio_url, audioFile])

  const resetForm = () => {
    setFormData({
      title: '',
      artist_id: '',
      album_id: '',
      genre: '',
      release_date: '',
      track_number: '',
      duration: '',
      is_explicit: false,
      audio_url: '',
      artwork_url: '',
    })
    setEditingId(null)
    setAudioFile(null)
    setCoverFile(null)
    setProgress({})
  }

  const openCreateModal = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const openEditModal = (song: AdminSong) => {
    resetForm()
    setEditingId(song.id)
    setSelectedSong(song)
    setFormData({
      title: song.title,
      artist_id: song.artist_id,
      album_id: song.album_id || '',
      genre: song.genre || '',
      release_date: song.release_date || '',
      track_number: song.track_number?.toString() || '',
      duration: song.duration.toString(),
      is_explicit: song.is_explicit,
      audio_url: song.audio_url,
      artwork_url: song.artwork_url || '',
    })
    setShowCreateModal(true)
  }

  const handleSubmit = async () => {
    if (!formData.title || !formData.artist_id || !formData.duration) {
      addToast({ type: 'error', title: 'Missing fields', message: 'Title, artist, and duration are required' })
      return
    }

    if (!formData.audio_url && !audioFile) {
      addToast({ type: 'error', title: 'Missing audio', message: 'Choose an audio file or paste a link' })
      return
    }

    // Files uploaded by this save, removed again if the save fails
    const uploaded: { id: string; kind: 'audio' | 'image' }[] = []

    try {
      setSubmitting(true)

      let audioUrl = formData.audio_url
      let publicId = (editingId && selectedSong?.cloudinary_public_id) || `external/${crypto.randomUUID()}`
      if (audioFile) {
        const media = await uploadMedia(audioFile, 'audio', (p) => setProgress(prev => ({ ...prev, audio: p })))
        uploaded.push({ id: media.publicId, kind: 'audio' })
        audioUrl = media.url
        publicId = media.publicId
      }
      let artworkUrl = formData.artwork_url
      if (coverFile) {
        const media = await uploadMedia(coverFile, 'image', (p) => setProgress(prev => ({ ...prev, cover: p })))
        uploaded.push({ id: media.publicId, kind: 'image' })
        artworkUrl = media.url
      }

      const songData = {
        title: formData.title,
        artist_id: formData.artist_id,
        album_id: formData.album_id || null,
        cloudinary_public_id: publicId,
        audio_url: audioUrl,
        artwork_url: artworkUrl || null,
        duration: parseInt(formData.duration),
        genre: formData.genre || null,
        release_date: formData.release_date || null,
        track_number: formData.track_number ? parseInt(formData.track_number) : null,
        source: 'cloudinary',
        is_explicit: formData.is_explicit,
        license_name: null,
        attribution: null,
      }

      if (editingId) {
        await updateSong(editingId, songData)
        // The old audio is no longer used
        const oldId = selectedSong?.cloudinary_public_id
        if (audioFile && oldId?.startsWith('melodify/')) deleteMedia(oldId, 'audio').catch(console.error)
        addToast({ type: 'success', title: 'Updated', message: 'Song has been updated' })
      } else {
        await createSong(songData)
        addToast({ type: 'success', title: 'Created', message: 'Song has been added' })
      }
      await loadSongs()

      setShowCreateModal(false)
      resetForm()
    } catch (err) {
      uploaded.forEach(({ id, kind }) => deleteMedia(id, kind).catch(console.error))
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setSubmitting(false)
      setProgress({})
    }
  }

  const handleDelete = async (song: AdminSong) => {
    if (!confirm(`Are you sure you want to delete "${song.title}"?`)) return
    try {
      setDeletingId(song.id)
      await deleteSong(song.id)
      if (song.cloudinary_public_id.startsWith('melodify/')) {
        await deleteMedia(song.cloudinary_public_id, 'audio').catch(() =>
          addToast({ type: 'error', title: 'File not removed', message: 'The song was deleted, but its audio is still in Cloudinary' }))
      }
      setSongs(prev => prev.filter(s => s.id !== song.id))
      setTotal(prev => prev - 1)
      addToast({ type: 'success', title: 'Deleted', message: 'Song has been removed' })
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {player}
      <PageBanner title="Songs" subtitle={`${total} ${total === 1 ? 'song' : 'songs'}` + ' in your library'} action="Add Song" onAction={openCreateModal} />
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search songs by title, artist or album" />

      {loading && songs.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${panel} h-20 animate-pulse`} />)}
        </div>
      ) : songs.length === 0 ? (
        <EmptyState icon={Music} text={search ? 'No songs match your search.' : 'No songs yet. Press “Add Song” to upload your first one.'} />
      ) : (
        <ul className={`${panel} divide-y divide-border-subtle`}>
          {songs.map((song) => (
            <li key={song.id} className="flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-overlay sm:gap-4 sm:px-5">
              <PlayCover title={song.title} artwork={song.artwork_url} playing={playingId === song.id} onClick={() => toggle(song.id, song.audio_url)} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-text-primary">{song.title}</p>
                <p className="truncate text-body-sm text-text-tertiary">
                  {song.artist_name}{song.album_title ? ` • ${song.album_title}` : ''}{song.is_explicit ? ' • Explicit' : ''}
                </p>
              </div>
              {song.genre && <span className="hidden rounded-full bg-green-500/10 px-3 py-1 text-caption font-semibold text-green-700 md:block">{song.genre}</span>}
              <span className="hidden w-20 text-right text-body-sm text-text-tertiary lg:block">{song.play_count.toLocaleString()} plays</span>
              <span className="w-12 text-right text-body-sm tabular-nums text-text-secondary">{formatDuration(song.duration)}</span>
              <RowActions name={song.title} onEdit={() => openEditModal(song)} onDelete={() => handleDelete(song)} deleting={deletingId === song.id} />
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} total={total} limit={limit} onPage={setPage} />

      {/* Create/Edit Modal */}
      <Modal isOpen={showCreateModal} onClose={() => { setShowCreateModal(false); resetForm(); }} size="xl">
        <ModalHeader>
          <h2 className="text-heading-md font-semibold">{editingId ? 'Edit Song' : 'Add New Song'}</h2>
        </ModalHeader>
        <ModalBody className="space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Metadata */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Song Details</h4>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Title *</label>
                <Input value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="Song title" required />
              </div>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Artist *</label>
                <select
                  value={formData.artist_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, artist_id: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-surface-base border border-border-subtle/50 rounded-xl text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-green/50 focus:border-transparent"
                  required
                >
                  <option value="">Select artist</option>
                  {artists.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Album</label>
                <select
                  value={formData.album_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, album_id: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-surface-base border border-border-subtle/50 rounded-xl text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-green/50 focus:border-transparent"
                >
                  <option value="">Select album (optional)</option>
                  {albums.map(a => <option key={a.id} value={a.id}>{a.title} — {a.artist_name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-body-sm font-medium text-text-secondary mb-1">Genre</label>
                  <Input value={formData.genre} onChange={(e) => setFormData(prev => ({ ...prev, genre: e.target.value }))} placeholder="Pop, Rock, Hip Hop..." />
                </div>
                <div>
                  <label className="block text-body-sm font-medium text-text-secondary mb-1">Release Date</label>
                  <Input type="date" value={formData.release_date} onChange={(e) => setFormData(prev => ({ ...prev, release_date: e.target.value }))} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-body-sm font-medium text-text-secondary mb-1">Track Number</label>
                  <Input type="number" value={formData.track_number} onChange={(e) => setFormData(prev => ({ ...prev, track_number: e.target.value }))} placeholder="1" min="1" />
                </div>
                <div>
                  <label className="block text-body-sm font-medium text-text-secondary mb-1">Duration (seconds) *</label>
                  <Input type="number" value={formData.duration} onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))} placeholder="180" min="1" required />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_explicit"
                  checked={formData.is_explicit}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_explicit: e.target.checked }))}
                  className="w-4 h-4 rounded border-border-subtle text-brand-green focus:ring-brand-green/50"
                />
                <label htmlFor="is_explicit" className="text-body-sm text-text-secondary cursor-pointer">Explicit content</label>
              </div>
            </div>

            {/* Right: Media */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Media</h4>
              <MediaField label="Audio *" kind="audio" value={formData.audio_url} onChange={(v) => setFormData(prev => ({ ...prev, audio_url: v }))} file={audioFile} onFile={setAudioFile} progress={progress.audio} />
              <MediaField label="Cover image (optional)" kind="image" value={formData.artwork_url} onChange={(v) => setFormData(prev => ({ ...prev, artwork_url: v }))} file={coverFile} onFile={setCoverFile} progress={progress.cover} />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => { setShowCreateModal(false); resetForm(); }} disabled={submitting}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting} loading={submitting}>
            {editingId ? 'Update Song' : 'Add Song'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}