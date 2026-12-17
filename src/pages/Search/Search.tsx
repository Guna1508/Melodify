/**
 * Search Page
 */

import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Clock, Search as SearchIcon, X } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { TrackList } from '@/components/music/TrackList'
import { AlbumCard } from '@/components/music/AlbumCard'
import { ArtistCard } from '@/components/music/ArtistCard'
import { PlaylistCard } from '@/components/music/PlaylistCard'
import { CardGrid, Empty, Loading, Section } from '@/components/common/Section'
import { useDebounce } from '@/hooks/useDebounce'
import { useUIStore } from '@/stores/uiStore'
import { searchEverything } from '@/services/music/catalog'
import { getGenres } from '@/services/supabase/database'
import { toastError } from '@/utils/actions'

const FILTERS = ['all', 'songs', 'albums', 'artists', 'playlists'] as const
const RECENT_KEY = 'melodify_recent_searches'

function loadRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]')
  } catch {
    return []
  }
}

export function Search() {
  const { searchQuery, setSearchQuery, clearSearchQuery } = useUIStore()
  const query = useDebounce(searchQuery, 300).trim()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all')
  const [recent, setRecent] = useState(loadRecent)

  const { data, isLoading, error } = useQuery({ queryKey: ['search', query], queryFn: () => searchEverything(query), enabled: !!query })
  const genres = useQuery({ queryKey: ['genres'], queryFn: getGenres })

  useEffect(() => {
    if (error) toastError('Search failed')(error)
  }, [error])

  const found = data ? data.songs.length + data.albums.length + data.artists.length + data.playlists.length : 0

  // Remember searches that found something, once the listener has stopped typing
  useEffect(() => {
    if (!query || !found) return
    const timer = setTimeout(() => {
      setRecent((list) => {
        const next = [query, ...list.filter((q) => q.toLowerCase() !== query.toLowerCase())].slice(0, 8)
        localStorage.setItem(RECENT_KEY, JSON.stringify(next))
        return next
      })
    }, 1500)
    return () => clearTimeout(timer)
  }, [query, found])

  const clearRecent = () => {
    localStorage.removeItem(RECENT_KEY)
    setRecent([])
  }

  const show = (type: (typeof FILTERS)[number]) => filter === 'all' || filter === type
  const visible = data ? (['songs', 'albums', 'artists', 'playlists'] as const).filter(show).reduce((n, k) => n + data[k].length, 0) : 0

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Search</h1>
      <div className="max-w-2xl">
        <Input
          type="search"
          placeholder="Search songs, artists, albums, playlists or genres"
          aria-label="Search"
          autoFocus
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<SearchIcon className="h-5 w-5" />}
          rightIcon={searchQuery && (
            <button type="button" onClick={clearSearchQuery} aria-label="Clear search" className="text-text-tertiary hover:text-text-primary">
              <X className="h-5 w-5" />
            </button>
          )}
        />
      </div>

      {query ? (
        <>
          <div className="flex gap-2 overflow-x-auto" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className={cn('px-4 py-2 rounded-full text-body-sm font-medium capitalize', filter === f ? 'bg-brand-green text-surface-base' : 'bg-surface-overlay text-text-secondary hover:text-text-primary')}
              >
                {f}
              </button>
            ))}
          </div>

          {isLoading ? (
            <Loading />
          ) : !data || visible === 0 ? (
            <Empty title={`No results for "${query}"`} hint="Check the spelling or try another word." />
          ) : (
            <div className="space-y-8">
              {show('songs') && data.songs.length > 0 && <Section title="Songs"><TrackList tracks={data.songs} showAlbum /></Section>}
              {show('artists') && data.artists.length > 0 && <Section title="Artists"><CardGrid>{data.artists.map((a) => <ArtistCard key={a.id} artist={a} />)}</CardGrid></Section>}
              {show('albums') && data.albums.length > 0 && <Section title="Albums"><CardGrid>{data.albums.map((a) => <AlbumCard key={a.id} album={a} />)}</CardGrid></Section>}
              {show('playlists') && data.playlists.length > 0 && <Section title="Playlists"><CardGrid>{data.playlists.map((p) => <PlaylistCard key={p.id} playlist={p} />)}</CardGrid></Section>}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-8">
          {recent.length > 0 && (
            <Section title="Recent searches" action={<Button variant="ghost" size="sm" onClick={clearRecent}>Clear</Button>}>
              <div className="space-y-1">
                {recent.map((item) => (
                  <button key={item} type="button" onClick={() => setSearchQuery(item)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-text-primary hover:bg-surface-overlay">
                    <Clock className="h-4 w-4 text-text-tertiary" /> {item}
                  </button>
                ))}
              </div>
            </Section>
          )}
          {!!genres.data?.length && (
            <Section title="Try a genre">
              <div className="flex flex-wrap gap-2">
                {genres.data.map((g) => <Button key={g.name} variant="secondary" size="sm" onClick={() => setSearchQuery(g.name)}>{g.name}</Button>)}
              </div>
            </Section>
          )}
        </div>
      )}
    </div>
  )
}
