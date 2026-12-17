/**
 * Shared frame for album, artist and playlist cards
 */

import { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ListMusic, MoreHorizontal, Play, Share2, SkipForward } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { useQueue } from '@/hooks/useQueue'
import { Button } from '@/components/common/Button'
import { Dropdown } from '@/components/common/Dropdown'
import { share, toast, toastError } from '@/utils/actions'
import type { DropdownItem } from '@/types/ui'
import type { Song } from '@/types/music'

interface MediaCardProps {
  href: string
  title: string
  image?: string
  round?: boolean
  songs: () => Promise<Song[]>
  extraItems?: DropdownItem[]
  children?: ReactNode
  className?: string
}

export function MediaCard({ href, title, image, round, songs, extraItems = [], children, className }: MediaCardProps) {
  const navigate = useNavigate()
  const { playAll, playTrackNext, playTrackLater } = useQueue()

  const withSongs = (run: (list: Song[]) => void) => () => {
    songs()
      .then((list) => (list.length ? run(list) : toast('Nothing to play', `${title} has no songs yet.`)))
      .catch(toastError('Could not load songs'))
  }
  const play = withSongs(playAll)

  const items: DropdownItem[] = [
    { label: 'Play', icon: <Play className="h-4 w-4" />, onClick: play },
    { label: 'Play next', icon: <SkipForward className="h-4 w-4" />, onClick: withSongs((list) => [...list].reverse().forEach(playTrackNext)) },
    { label: 'Add to queue', icon: <ListMusic className="h-4 w-4" />, onClick: withSongs((list) => { list.forEach(playTrackLater); toast('Added to queue', title) }) },
    ...extraItems,
    { label: 'Share', icon: <Share2 className="h-4 w-4" />, onClick: () => share(title, href) },
  ]

  return (
    <div className={cn('group flex flex-col min-w-0 p-3 rounded-xl transition-colors hover:bg-surface-overlay', className)}>
      <div className="relative">
        <Link to={href} aria-label={title} className={cn('block aspect-square overflow-hidden bg-surface-highlight', round ? 'rounded-full' : 'rounded-lg')}>
          {image ? (
            <img src={image} alt="" loading="lazy" className="w-full h-full object-cover" />
          ) : (
            <span className="w-full h-full flex items-center justify-center text-heading-xl text-text-tertiary">{title.charAt(0).toUpperCase()}</span>
          )}
        </Link>
        <Button
          variant="primary"
          onClick={play}
          aria-label={`Play ${title}`}
          className="absolute bottom-2 right-2 h-11 w-11 !px-0 shadow-elevation-3 sm:opacity-0 group-hover:opacity-100 focus:opacity-100"
        >
          <Play className="h-5 w-5 ml-0.5" />
        </Button>
      </div>
      <div className="mt-3 flex items-start gap-1">
        <div className={cn('flex-1 min-w-0', round && 'text-center')}>
          <button type="button" onClick={() => navigate(href)} className="font-semibold text-text-primary truncate block w-full text-inherit [text-align:inherit]">
            {title}
          </button>
          <div className="text-body-sm text-text-tertiary truncate">{children}</div>
        </div>
        <Dropdown
          trigger={<Button variant="icon" size="sm" aria-label={`More options for ${title}`}><MoreHorizontal className="h-4 w-4" /></Button>}
          items={items}
          align="end"
        />
      </div>
    </div>
  )
}
