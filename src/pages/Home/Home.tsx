/**
 * Home Page
 */

import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Clock, Compass, Heart, Library, Play, Shuffle } from 'lucide-react'
import { TrackList } from '@/components/music/TrackList'
import { AlbumCard } from '@/components/music/AlbumCard'
import { ArtistCard } from '@/components/music/ArtistCard'
import { PlaylistCard } from '@/components/music/PlaylistCard'
import { Empty, Loading } from '@/components/common/Section'
import { useQueue } from '@/hooks/useQueue'
import { fetchArtists, fetchFeaturedSongs, fetchLikedSongs, fetchNewReleases, fetchPublicPlaylists, fetchRecentlyPlayed } from '@/services/music/catalog'
import { useAuthStore } from '@/stores/authStore'
import type { Song } from '@/types/music'

const unique = (songs: Song[] = []) => songs.filter((s, i) => songs.findIndex((o) => o.id === s.id) === i)

const QUICK = [
  { label: 'Liked Songs', to: '/liked-songs', icon: Heart, tint: 'from-pink-500 to-rose-600' },
  { label: 'Recently Played', to: '/recently-played', icon: Clock, tint: 'from-sky-500 to-indigo-600' },
  { label: 'Your Library', to: '/library', icon: Library, tint: 'from-emerald-500 to-teal-600' },
  { label: 'Explore', to: '/explore', icon: Compass, tint: 'from-amber-500 to-orange-600' },
]

/** A titled section whose cards scroll sideways */
function Row({ title, to, children }: { title: string; to?: string; children: ReactNode }) {
  return (
    <section className="animate-fade-in">
      <div className="flex items-end justify-between gap-3 mb-4">
        <h2 className="text-heading-md text-text-primary">{title}</h2>
        {to && <Link to={to} className="text-body-sm font-semibold text-text-tertiary hover:text-text-primary hover:underline">Show all</Link>}
      </div>
      <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1 snap-x [scrollbar-width:thin]">{children}</div>
    </section>
  )
}

const Item = ({ children }: { children: ReactNode }) => <div className="w-40 sm:w-44 flex-shrink-0 snap-start">{children}</div>

export function Home() {
  const userId = useAuthStore((s) => s.user?.id)
  const name = useAuthStore((s) => s.profile?.full_name || s.profile?.username)
  const { playAll } = useQueue()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const recent = useQuery({ queryKey: ['recently-played', userId], queryFn: () => fetchRecentlyPlayed(userId!, 50), enabled: !!userId })
  const liked = useQuery({ queryKey: ['liked-songs', userId], queryFn: () => fetchLikedSongs(userId!), enabled: !!userId })
  const featured = useQuery({ queryKey: ['featured-songs'], queryFn: () => fetchFeaturedSongs(10) })
  const releases = useQuery({ queryKey: ['new-releases'], queryFn: () => fetchNewReleases(12) })
  const artists = useQuery({ queryKey: ['artists'], queryFn: () => fetchArtists(12) })
  const playlists = useQuery({ queryKey: ['public-playlists'], queryFn: () => fetchPublicPlaylists(12) })

  const recentSongs = unique(recent.data).slice(0, 5)
  const picks = featured.data ?? []
  const shuffled = () => playAll([...picks].sort(() => Math.random() - 0.5))

  return (
    <div className="space-y-10">
      {/* Hero */}
      <header className="relative overflow-hidden rounded-2xl p-6 sm:p-10 bg-gradient-to-br from-brand-green/40 via-brand-teal/20 to-surface-elevated">
        <div className="pointer-events-none absolute -top-24 -right-16 h-72 w-72 rounded-full bg-brand-green/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-brand-blue/20 blur-3xl" aria-hidden />
        <div className="relative">
          <p className="text-body-sm font-semibold uppercase tracking-widest text-brand-green">{greeting}</p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-text-primary">
            {name ? <>Welcome back, <span className="bg-gradient-to-r from-brand-green to-brand-teal bg-clip-text text-transparent">{name}</span></> : 'Welcome to Melodify'}
          </h1>
          <p className="mt-3 max-w-xl text-body-md text-text-secondary">Pick up where you left off, or let us queue up something fresh.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={!picks.length} onClick={() => playAll(picks)} className="inline-flex items-center gap-2 rounded-full bg-brand-green px-6 py-3 font-bold text-black shadow-lg shadow-brand-green/30 transition hover:scale-105 hover:bg-brand-green-hover disabled:opacity-50 disabled:hover:scale-100">
              <Play className="h-5 w-5 fill-current" /> Play popular
            </button>
            <button type="button" disabled={!picks.length} onClick={shuffled} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 font-semibold text-text-primary backdrop-blur transition hover:bg-white/20 disabled:opacity-50">
              <Shuffle className="h-5 w-5" /> Shuffle mix
            </button>
          </div>
        </div>
      </header>

      {/* Quick access */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {QUICK.map(({ label, to, icon: Icon, tint }) => (
          <Link key={to} to={to} className="group flex items-center gap-3 overflow-hidden rounded-lg bg-surface-overlay transition hover:bg-surface-highlight">
            <span className={`flex h-14 w-14 flex-shrink-0 items-center justify-center bg-gradient-to-br ${tint}`}><Icon className="h-6 w-6 text-white" /></span>
            <span className="truncate pr-3 font-semibold text-text-primary">{label}</span>
          </Link>
        ))}
      </div>

      {recentSongs.length > 0 && (
        <section className="animate-fade-in">
          <div className="flex items-end justify-between mb-4">
            <h2 className="text-heading-md text-text-primary">Jump back in</h2>
            <Link to="/recently-played" className="text-body-sm font-semibold text-text-tertiary hover:text-text-primary hover:underline">Show all</Link>
          </div>
          <TrackList tracks={recentSongs} showAlbum />
        </section>
      )}

      {!!liked.data?.length && (
        <section className="animate-fade-in">
          <div className="flex items-end justify-between mb-4">
            <h2 className="text-heading-md text-text-primary">Your Liked Songs</h2>
            <Link to="/liked-songs" className="text-body-sm font-semibold text-text-tertiary hover:text-text-primary hover:underline">Show all</Link>
          </div>
          <TrackList tracks={liked.data.slice(0, 5)} showAlbum />
        </section>
      )}

      <section className="animate-fade-in">
        <h2 className="text-heading-md text-text-primary mb-4">Popular right now</h2>
        {featured.isLoading ? <Loading /> : picks.length ? <TrackList tracks={picks} showAlbum showPlays /> : <Empty title="No songs yet" />}
      </section>

      {!!releases.data?.length && <Row title="New releases">{releases.data.map((a) => <Item key={a.id}><AlbumCard album={a} /></Item>)}</Row>}
      {!!artists.data?.length && <Row title="Artists you may like">{artists.data.map((a) => <Item key={a.id}><ArtistCard artist={a} /></Item>)}</Row>}
      {!!playlists.data?.length && <Row title="Public playlists">{playlists.data.map((p) => <Item key={p.id}><PlaylistCard playlist={p} /></Item>)}</Row>}
    </div>
  )
}
