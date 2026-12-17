/**
 * Artist Page
 */

import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Play, Share2, Shuffle, UserCheck, UserPlus } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Avatar } from '@/components/common/Avatar'
import { TrackList } from '@/components/music/TrackList'
import { AlbumCard } from '@/components/music/AlbumCard'
import { CardGrid, Empty, Loading, Section } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { useFollowArtist } from '@/hooks/useLibrary'
import { fetchArtist, fetchArtistAlbums, fetchArtistTopTracks } from '@/services/music/catalog'
import { share, shuffled } from '@/utils/actions'

export function Artist() {
  const { id } = useParams<{ id: string }>()
  const { playAll } = useQueue()
  const follow = useFollowArtist(id)
  const artist = useQuery({ queryKey: ['artist', id], queryFn: () => fetchArtist(id!), enabled: !!id })
  const tracks = useQuery({ queryKey: ['artist-top-tracks', id], queryFn: () => fetchArtistTopTracks(id!, 50), enabled: !!id })
  const albums = useQuery({ queryKey: ['artist-albums', id], queryFn: () => fetchArtistAlbums(id!), enabled: !!id })

  if (artist.isLoading) return <Loading />
  if (!artist.data) return <Empty title="Artist not found" hint="It may have been removed."><Link to="/explore" className="text-brand-green">Explore music</Link></Empty>

  const songs = tracks.data ?? []
  const { name, imageUrl, bannerUrl, biography } = artist.data

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-2xl bg-surface-elevated">
        {bannerUrl && <img src={bannerUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />}
        <div className="relative flex flex-col sm:flex-row items-center sm:items-end gap-6 p-6">
          <Avatar src={imageUrl} name={name} className="w-40 h-40 flex-shrink-0 shadow-elevation-3" />
          <div className="min-w-0 text-center sm:text-left">
            <h1 className="text-heading-xl text-text-primary">{name}</h1>
            <p className="text-body-sm text-text-secondary">{songs.length} {songs.length === 1 ? 'song' : 'songs'} • {albums.data?.length ?? 0} {albums.data?.length === 1 ? 'album' : 'albums'}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4">
              <Button onClick={() => playAll(songs)} disabled={!songs.length}><Play className="h-5 w-5" /> Play</Button>
              <Button variant="secondary" onClick={() => playAll(shuffled(songs))} disabled={!songs.length}><Shuffle className="h-5 w-5" /> Shuffle</Button>
              <Button variant="secondary" onClick={follow.toggle} loading={follow.isPending} aria-pressed={follow.isOn}>
                {follow.isOn ? <UserCheck className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />} {follow.isOn ? 'Following' : 'Follow'}
              </Button>
              <Button variant="ghost" onClick={() => share(name, `/artist/${id}`)}><Share2 className="h-5 w-5" /> Share</Button>
            </div>
          </div>
        </div>
      </header>

      <Section title="Popular">
        {tracks.isLoading ? <Loading /> : songs.length ? <TrackList tracks={songs.slice(0, 10)} showArtist={false} showAlbum showPlays /> : <Empty title="No songs yet" />}
      </Section>
      {!!albums.data?.length && <Section title="Albums"><CardGrid>{albums.data.map((a) => <AlbumCard key={a.id} album={a} />)}</CardGrid></Section>}
      {biography && <Section title="About"><p className="text-body-md text-text-secondary max-w-3xl whitespace-pre-line">{biography}</p></Section>}
    </div>
  )
}
