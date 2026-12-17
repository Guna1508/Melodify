/**
 * Admin Albums Management
 */

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Album } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/common/Modal'
import { getAdminAlbums, createAlbum, updateAlbum, deleteAlbum } from '@/services/supabase/admin'
import { getAdminArtists } from '@/services/supabase/admin'
import { MediaField } from '@/components/admin/MediaField'
import { uploadMedia } from '@/services/cloudinary/upload'
import type { AdminAlbum, AdminArtist } from '@/services/supabase/admin'
import { useUIStore } from '@/stores/uiStore'
import { panel, PageBanner, SearchBar, EmptyState, Pager, RowActions } from '@/components/admin/Catalog'

export function Albums() {
  const [albums, setAlbums] = useState<AdminAlbum[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(20)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const [showCreateModal, setShowCreateModal] = useState(() => searchParams.has('new'))
  useEffect(() => {
    if (searchParams.has('new')) setSearchParams({}, { replace: true })
  }, [searchParams, setSearchParams])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [artists, setArtists] = useState<AdminArtist[]>([])
  const [formData, setFormData] = useState({
    title: '',
    artist_id: '',
    artwork_url: '',
    release_date: '',
    description: '',
  })
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { addToast } = useUIStore()


  useEffect(() => {
    loadAlbums()
    loadArtists()
  }, [page, search])

  const loadAlbums = async () => {
    try {
      setLoading(true)
      const data = await getAdminAlbums(page, limit, search)
      setAlbums(data.albums)
      setTotal(data.total)
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to load albums', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }

  const loadArtists = async () => {
    try {
      const data = await getAdminArtists(1, 500)
      setArtists(data.artists)
    } catch (err) {
      console.error('Failed to load artists:', err)
    }
  }


  const resetForm = () => {
    setFormData({ title: '', artist_id: '', artwork_url: '', release_date: '', description: '' })
    setEditingId(null)
    setCoverFile(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const openEditModal = (album: AdminAlbum) => {
    resetForm()
    setEditingId(album.id)
    setFormData({
      title: album.title,
      artist_id: album.artist_id,
      artwork_url: album.artwork_url || '',
      release_date: album.release_date || '',
      description: album.description || '',
    })
    setShowCreateModal(true)
  }

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.artist_id) {
      addToast({ type: 'error', title: 'Missing fields', message: 'Title and artist are required' })
      return
    }

    try {
      setSubmitting(true)
      const artwork_url = coverFile ? (await uploadMedia(coverFile, 'image')).url : formData.artwork_url
      const albumData = {
        title: formData.title.trim(),
        artist_id: formData.artist_id,
        artwork_url: artwork_url || null,
        release_date: formData.release_date || null,
        description: formData.description.trim() || null,
      }

      if (editingId) {
        await updateAlbum(editingId, albumData)
        setAlbums(prev => prev.map(a => a.id === editingId ? { ...a, ...albumData } : a))
        addToast({ type: 'success', title: 'Updated', message: 'Album has been updated' })
      } else {
        const newAlbum = await createAlbum(albumData)
        setAlbums(prev => [newAlbum, ...prev])
        setTotal(prev => prev + 1)
        addToast({ type: 'success', title: 'Created', message: 'Album has been added' })
      }

      setShowCreateModal(false)
      resetForm()
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (album: AdminAlbum) => {
    if (!confirm(`Are you sure you want to delete "${album.title}"? Its songs are kept.`)) return
    try {
      setDeletingId(album.id)
      await deleteAlbum(album.id)
      setAlbums(prev => prev.filter(a => a.id !== album.id))
      setTotal(prev => prev - 1)
      addToast({ type: 'success', title: 'Deleted', message: 'Album has been removed' })
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageBanner title="Albums" subtitle={`${total} ${total === 1 ? 'album' : 'albums'}` + ' in your library'} action="Add Album" onAction={openCreateModal} />
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search albums by title" />

      {loading && albums.length === 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${panel} h-64 animate-pulse`} />)}
        </div>
      ) : albums.length === 0 ? (
        <EmptyState icon={Album} text={search ? 'No albums match your search.' : 'No albums yet. Press “Add Album” to create one.'} />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {albums.map((album) => (
            <li key={album.id} className={`${panel} p-3 transition-all hover:-translate-y-0.5 hover:shadow-md`}>
              <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-green to-brand-teal text-white">
                {album.artwork_url ? <img src={album.artwork_url} alt="" className="h-full w-full object-cover" /> : <Album className="h-12 w-12 opacity-80" />}
              </div>
              <p className="mt-3 truncate font-semibold text-text-primary">{album.title}</p>
              <p className="truncate text-body-sm text-text-tertiary">{album.artist_name}</p>
              <div className="mt-2 flex items-center justify-between gap-1">
                <span className="text-caption font-semibold text-text-secondary">
                  {album.songs_count} {album.songs_count === 1 ? 'song' : 'songs'}{album.release_date ? ` • ${album.release_date.slice(0, 4)}` : ''}
                </span>
                <RowActions name={album.title} onEdit={() => openEditModal(album)} onDelete={() => handleDelete(album)} deleting={deletingId === album.id} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} total={total} limit={limit} onPage={setPage} />

      {/* Create/Edit Modal */}
      <Modal isOpen={showCreateModal} onClose={() => { setShowCreateModal(false); resetForm(); }} size="lg">
        <ModalHeader>
          <h2 className="text-heading-md font-semibold">{editingId ? 'Edit Album' : 'Add New Album'}</h2>
        </ModalHeader>
        <ModalBody className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Album Details</h4>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Title *</label>
                <Input value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="Album title" required />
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
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Release Date</label>
                <Input type="date" value={formData.release_date} onChange={(e) => setFormData(prev => ({ ...prev, release_date: e.target.value }))} />
              </div>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-surface-base border border-border-subtle/50 rounded-xl text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-green/50 focus:border-transparent resize-none"
                  placeholder="Album description, credits, notes..."
                />
              </div>
            </div>

            {/* Artwork */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Cover Artwork</h4>

              <MediaField label="Cover image" kind="image" value={formData.artwork_url} onChange={(v) => setFormData(prev => ({ ...prev, artwork_url: v }))} file={coverFile} onFile={setCoverFile} />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => { setShowCreateModal(false); resetForm(); }} disabled={submitting}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting} loading={submitting}>
            {editingId ? 'Update Album' : 'Create Album'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}