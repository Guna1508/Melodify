/**
 * Building blocks shared by the admin Dashboard, Songs, Artists and Albums pages
 */

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Edit2, Loader2, Pause, Play, Plus, Search, Trash2 } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { Button } from '@/components/common/Button'

export const panel = 'rounded-2xl bg-surface-elevated border border-border-subtle shadow-sm'

export function PageBanner({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction?: () => void }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f7a3a] via-[#128a57] to-[#0f766e] p-6 text-white shadow-lg sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-20 right-32 h-40 w-40 rounded-full bg-white/10" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-heading-xl font-bold">{title}</h1>
          <p className="mt-1 text-body-md text-white/85">{subtitle}</p>
        </div>
        {action && (
          <button type="button" onClick={onAction} className="flex items-center gap-2 self-start rounded-full bg-white px-5 py-3 text-body-sm font-semibold text-[#0f7a3a] shadow-md transition-transform hover:-translate-y-0.5 sm:self-auto">
            <Plus className="h-4 w-4" /> {action}
          </button>
        )}
      </div>
    </section>
  )
}

export function SearchBar({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className={cn(panel, 'flex items-center gap-3 px-5 py-3 focus-within:border-brand-green')}>
      <Search className="h-5 w-5 shrink-0 text-text-tertiary" aria-hidden="true" />
      <input type="search" aria-label={placeholder} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-transparent py-1 text-body-md text-text-primary outline-none placeholder:text-text-tertiary" />
    </div>
  )
}

export function EmptyState({ icon: Icon, text }: { icon: React.ElementType; text: string }) {
  return (
    <div className={cn(panel, 'py-14 text-center')}>
      <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/10 text-green-700">
        <Icon className="h-7 w-7" />
      </span>
      <p className="text-body-md text-text-secondary">{text}</p>
    </div>
  )
}

export function Pager({ page, total, limit, onPage }: { page: number; total: number; limit: number; onPage: (p: number) => void }) {
  const pages = Math.ceil(total / limit)
  if (pages <= 1) return null
  return (
    <div className="flex items-center justify-center gap-3">
      <Button variant="secondary" size="sm" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
      <span className="text-body-sm text-text-secondary">Page {page} of {pages}</span>
      <Button variant="secondary" size="sm" aria-label="Next page" disabled={page === pages} onClick={() => onPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
    </div>
  )
}

export function RowActions({ name, onEdit, onDelete, deleting }: { name: string; onEdit: () => void; onDelete: () => void; deleting: boolean }) {
  const base = 'flex h-9 w-9 items-center justify-center rounded-full text-text-tertiary transition-colors'
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button type="button" aria-label={`Edit ${name}`} onClick={onEdit} className={cn(base, 'hover:bg-green-500/10 hover:text-green-700')}>
        <Edit2 className="h-4 w-4" />
      </button>
      <button type="button" aria-label={`Delete ${name}`} onClick={onDelete} disabled={deleting} className={cn(base, 'hover:bg-red-500/10 hover:text-brand-red')}>
        {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
      </button>
    </div>
  )
}

/** One shared audio player so only one song previews at a time */
export function usePreview() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playingId, setPlayingId] = useState<string | null>(null)
  const toggle = (id: string, url: string) => {
    const audio = audioRef.current
    if (!audio) return
    if (playingId === id) {
      audio.pause()
      return setPlayingId(null)
    }
    audio.src = url
    audio.play().then(() => setPlayingId(id), () => setPlayingId(null))
  }
  const player = <audio ref={audioRef} onEnded={() => setPlayingId(null)} />
  return { player, playingId, toggle }
}

export function PlayCover({ title, artwork, playing, onClick }: { title: string; artwork: string | null; playing: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={`${playing ? 'Pause' : 'Play'} ${title}`} className="group relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-green to-brand-teal text-white">
      {artwork && <img src={artwork} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      <span className={cn('absolute inset-0 flex items-center justify-center bg-black/35 transition-opacity', playing ? 'opacity-100' : 'opacity-70 group-hover:opacity-100')}>
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
      </span>
    </button>
  )
}

export interface Bar {
  label: string
  value: number
}

/** New sign-ups for each of the last `days` days */
export function signupsPerDay(users: { created_at: string }[], days: number): Bar[] {
  return Array.from({ length: days }, (_, i) => {
    const day = new Date()
    day.setDate(day.getDate() - (days - 1 - i))
    return {
      label: day.toLocaleDateString(undefined, days > 7 ? { day: 'numeric', month: 'short' } : { weekday: 'short' }),
      value: users.filter((u) => new Date(u.created_at).toDateString() === day.toDateString()).length,
    }
  })
}

/** Single-series column chart: one hue, detail on hover. Long ranges label only the peak and every 7th day */
export function Columns({ data, unit }: { data: Bar[]; unit: string }) {
  const max = Math.max(1, ...data.map((d) => d.value))
  const dense = data.length > 10
  return (
    <div className={cn('flex h-44 items-end', dense ? 'gap-0.5' : 'gap-2 sm:gap-4')} role="list">
      {data.map((d, i) => (
        <div key={d.label} role="listitem" title={`${d.label}: ${d.value} ${unit}`} aria-label={`${d.label}: ${d.value} ${unit}`} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <span className="h-4 text-caption font-semibold text-text-secondary">{!dense || (d.value > 0 && d.value === max) ? d.value : ''}</span>
          <div className="flex w-full flex-1 items-end justify-center border-b border-border-default">
            <div className="w-full max-w-[28px] rounded-t bg-[#178a43] transition-opacity group-hover:opacity-75" style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="h-4 w-full whitespace-nowrap text-center text-caption text-text-tertiary">
            {!dense || (data.length - 1 - i) % 7 === 0 ? d.label : ''}
          </span>
        </div>
      ))}
    </div>
  )
}

/** Five largest genres as horizontal bars */
export function GenreBars({ songs }: { songs: { genre: string | null }[] }) {
  const counts = songs.reduce<Record<string, number>>((acc, s) => {
    const genre = s.genre?.trim() || 'No genre'
    acc[genre] = (acc[genre] || 0) + 1
    return acc
  }, {})
  const genres = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5)
  if (genres.length === 0) return <p className="py-10 text-center text-body-sm text-text-tertiary">Add a song to see your genres here.</p>
  return (
    <ul className="space-y-3">
      {genres.map(([genre, count]) => (
        <li key={genre} title={`${genre}: ${count}`} className="group">
          <div className="mb-1 flex justify-between text-body-sm">
            <span className="truncate text-text-secondary">{genre}</span>
            <span className="font-semibold text-text-primary">{count}</span>
          </div>
          <div className="h-2 rounded-r bg-surface-overlay">
            <div className="h-2 rounded-r bg-[#178a43] transition-opacity group-hover:opacity-75" style={{ width: `${(count / genres[0][1]) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}
