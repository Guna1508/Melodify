/**
 * Admin Artists Management
 */

import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/common/Modal'
import { getAdminArtists, createArtist, updateArtist, deleteArtist } from '@/services/supabase/admin'
import { MediaField } from '@/components/admin/MediaField'
import { uploadMedia } from '@/services/cloudinary/upload'
import type { AdminArtist } from '@/services/supabase/admin'
import { useUIStore } from '@/stores/uiStore'
import { panel, PageBanner, SearchBar, EmptyState, Pager, RowActions } from '@/components/admin/Catalog'

export function Artists() {
  const [artists, setArtists] = useState<AdminArtist[]>([])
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
  const [formData, setFormData] = useState({ name: '', biography: '', image_url: '', banner_url: '' })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { addToast } = useUIStore()


  useEffect(() => {
    loadArtists()
  }, [page, search])

  const loadArtists = async () => {
    try {
      setLoading(true)
      const data = await getAdminArtists(page, limit, search)
      setArtists(data.artists)
      setTotal(data.total)
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to load artists', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setLoading(false)
    }
  }


  const resetForm = () => {
    setFormData({ name: '', biography: '', image_url: '', banner_url: '' })
    setEditingId(null)
    setImageFile(null)
    setBannerFile(null)
  }

  const openCreateModal = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const openEditModal = (artist: AdminArtist) => {
    resetForm()
    setEditingId(artist.id)
    setFormData({
      name: artist.name,
      biography: artist.biography || '',
      image_url: artist.image_url || '',
      banner_url: artist.banner_url || '',
    })
    setShowCreateModal(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      addToast({ type: 'error', title: 'Missing name', message: 'Artist name is required' })
      return
    }

    try {
      setSubmitting(true)
      const image_url = imageFile ? (await uploadMedia(imageFile, 'image')).url : formData.image_url
      const banner_url = bannerFile ? (await uploadMedia(bannerFile, 'image')).url : formData.banner_url
      const artistData = {
        name: formData.name.trim(),
        biography: formData.biography.trim() || null,
        image_url: image_url || null,
        banner_url: banner_url || null,
      }

      if (editingId) {
        await updateArtist(editingId, artistData)
        setArtists(prev => prev.map(a => a.id === editingId ? { ...a, ...artistData } : a))
        addToast({ type: 'success', title: 'Updated', message: 'Artist has been updated' })
      } else {
        const newArtist = await createArtist(artistData)
        setArtists(prev => [newArtist, ...prev])
        setTotal(prev => prev + 1)
        addToast({ type: 'success', title: 'Created', message: 'Artist has been added' })
      }

      setShowCreateModal(false)
      resetForm()
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (artist: AdminArtist) => {
    if (!confirm(`Are you sure you want to delete "${artist.name}"? This will also remove all associated songs and albums.`)) return
    try {
      setDeletingId(artist.id)
      await deleteArtist(artist.id)
      setArtists(prev => prev.filter(a => a.id !== artist.id))
      setTotal(prev => prev - 1)
      addToast({ type: 'success', title: 'Deleted', message: 'Artist has been removed' })
    } catch (err) {
      addToast({ type: 'error', title: 'Failed', message: err instanceof Error ? err.message : 'Unknown error' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <PageBanner title="Artists" subtitle={`${total} ${total === 1 ? 'artist' : 'artists'}` + ' on Melodify'} action="Add Artist" onAction={openCreateModal} />
      <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder="Search artists by name" />

      {loading && artists.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className={`${panel} h-56 animate-pulse`} />)}
        </div>
      ) : artists.length === 0 ? (
        <EmptyState icon={UserPlus} text={search ? 'No artists match your search.' : 'No artists yet. Press “Add Artist” to create one.'} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {artists.map((artist) => (
            <li key={artist.id} className={`${panel} overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md`}>
              <div className="h-24 bg-gradient-to-br from-brand-green/70 to-brand-teal/70">
                {artist.banner_url && <img src={artist.banner_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="px-4 pb-4">
                <div className="relative -mt-10 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-surface-elevated bg-surface-overlay text-heading-md font-bold text-text-tertiary">
                  {artist.image_url ? <img src={artist.image_url} alt="" className="h-full w-full object-cover" /> : artist.name[0]}
                </div>
                <p className="mt-2 truncate font-semibold text-text-primary">{artist.name}</p>
                <p className="line-clamp-2 min-h-[2.6rem] text-body-sm text-text-tertiary">{artist.biography || 'No biography yet'}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-caption font-semibold text-text-secondary">{artist.songs_count} {artist.songs_count === 1 ? 'song' : 'songs'} • {artist.albums_count} {artist.albums_count === 1 ? 'album' : 'albums'}</span>
                  <RowActions name={artist.name} onEdit={() => openEditModal(artist)} onDelete={() => handleDelete(artist)} deleting={deletingId === artist.id} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pager page={page} total={total} limit={limit} onPage={setPage} />

      {/* Create/Edit Modal */}
      <Modal isOpen={showCreateModal} onClose={() => { setShowCreateModal(false); resetForm(); }} size="lg">
        <ModalHeader>
          <h2 className="text-heading-md font-semibold">{editingId ? 'Edit Artist' : 'Add New Artist'}</h2>
        </ModalHeader>
        <ModalBody className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Basic Information</h4>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Name *</label>
                <Input value={formData.name} onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="Artist name" required />
              </div>

              <div>
                <label className="block text-body-sm font-medium text-text-secondary mb-1">Biography</label>
                <textarea
                  value={formData.biography}
                  onChange={(e) => setFormData(prev => ({ ...prev, biography: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-2.5 bg-surface-base border border-border-subtle/50 rounded-xl text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-green/50 focus:border-transparent resize-none"
                  placeholder="Artist biography, background, achievements..."
                />
              </div>
            </div>

            {/* Media */}
            <div className="space-y-4">
              <h4 className="font-medium text-text-primary border-b border-border-subtle pb-2">Media</h4>

              <MediaField label="Profile image" kind="image" value={formData.image_url} onChange={(v) => setFormData(prev => ({ ...prev, image_url: v }))} file={imageFile} onFile={setImageFile} />
              <MediaField label="Banner image" kind="image" value={formData.banner_url} onChange={(v) => setFormData(prev => ({ ...prev, banner_url: v }))} file={bannerFile} onFile={setBannerFile} />
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="secondary" onClick={() => { setShowCreateModal(false); resetForm(); }} disabled={submitting}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit} disabled={submitting} loading={submitting}>
            {editingId ? 'Update Artist' : 'Create Artist'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  )
}

