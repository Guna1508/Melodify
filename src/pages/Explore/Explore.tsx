/**
 * Explore: genres, charts, albums, artists and public playlists.
 * With a genre in the address (/genre/:name) it lists that genre's songs.
 */

import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Play } from 'lucide-react'
import { TrackList } from '@/components/music/TrackList'
import { AlbumCard } from '@/components/music/AlbumCard'
import { ArtistCard } from '@/components/music/ArtistCard'
import { PlaylistCard } from '@/components/music/PlaylistCard'
import { Button } from '@/components/common/Button'
import { CardGrid, Empty, Loading, Section } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { fetchArtists, fetchFeaturedSongs, fetchNewReleases, fetchPublicPlaylists, fetchSongsByGenre } from '@/services/music/catalog'
import { getGenres } from '@/services/supabase/database'

export function Explore() {
  const { genre } = useParams<{ genre?: string }>()
  return genre ? <Genre name={genre} /> : <Browse />
}

function Genre({ name }: { name: string }) {
  const { playAll } = useQueue()
  const { data, isLoading } = useQuery({ queryKey: ['genre-songs', name], queryFn: () => fetchSongsByGenre(name) })

  return (
    <div className="space-y-6">
      <Link to="/explore" className="text-body-sm text-text-tertiary hover:text-brand-green">← Explore</Link>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-heading-lg text-text-primary">{name}</h1>
        {!!data?.length && <Button onClick={() => playAll(data)}><Play className="h-5 w-5" /> Play all</Button>}
      </div>
      {isLoading ? <Loading /> : data?.length ? <TrackList tracks={data} showAlbum showPlays /> : <Empty title="No songs in this genre" />}
    </div>
  )
}

function Browse() {
  const genres = useQuery({ queryKey: ['genres'], queryFn: getGenres })
  const charts = useQuery({ queryKey: ['featured-songs'], queryFn: () => fetchFeaturedSongs(10) })
  const releases = useQuery({ queryKey: ['new-releases'], queryFn: () => fetchNewReleases(12) })
  const artists = useQuery({ queryKey: ['artists'], queryFn: () => fetchArtists(12) })
  const playlists = useQuery({ queryKey: ['public-playlists'], queryFn: () => fetchPublicPlaylists(12) })

  return (
    <div className="space-y-8">
      <h1 className="text-heading-lg text-text-primary">Explore</h1>

      <Section title="Browse by genre">
        {genres.isLoading ? (
          <Loading />
        ) : genres.data?.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {genres.data.map((genre) => (
              <Link key={genre.name} to={`/genre/${encodeURIComponent(genre.name)}`} className="rounded-xl bg-surface-elevated hover:bg-surface-overlay p-4">
                <span className="block font-semibold text-text-primary truncate">{genre.name}</span>
                <span className="text-body-sm text-text-tertiary">{genre.songCount} {genre.songCount === 1 ? 'song' : 'songs'}</span>
              </Link>
            ))}
          </div>
        ) : (
          <Empty title="No genres yet" />
        )}
      </Section>

      <Section title="Top songs">
        {charts.isLoading ? <Loading /> : charts.data?.length ? <TrackList tracks={charts.data} showAlbum showPlays /> : <Empty title="No songs yet" />}
      </Section>

      <Section title="New releases">
        {releases.data?.length ? <CardGrid>{releases.data.map((album) => <AlbumCard key={album.id} album={album} />)}</CardGrid> : <Empty title="No releases yet" />}
      </Section>

      <Section title="Artists">
        {artists.data?.length ? <CardGrid>{artists.data.map((artist) => <ArtistCard key={artist.id} artist={artist} />)}</CardGrid> : <Empty title="No artists yet" />}
      </Section>

      <Section title="Public playlists">
        {playlists.data?.length ? <CardGrid>{playlists.data.map((p) => <PlaylistCard key={p.id} playlist={p} />)}</CardGrid> : <Empty title="No public playlists yet" />}
      </Section>
    </div>
  )
}
