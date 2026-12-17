/**
 * Up-next list, opened from the player bar
 */

import { ChevronDown, ChevronUp, Trash2, X } from 'lucide-react'
import { cn } from '@/utils/helpers'
import { usePlayerStore } from '@/stores/playerStore'
import { Avatar } from '@/components/common/Avatar'
import { Button } from '@/components/common/Button'

export function QueuePanel({ onClose }: { onClose: () => void }) {
  const { queue, queueIndex, playQueueIndex, removeFromQueue, reorderQueue, clearQueue } = usePlayerStore()

  return (
    <aside
      aria-label="Queue"
      className="fixed right-2 bottom-[150px] lg:bottom-[98px] z-fixed w-96 max-w-[calc(100vw-1rem)] max-h-[60vh] flex flex-col rounded-2xl border border-border-subtle bg-surface-elevated shadow-elevation-4"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
        <h2 className="font-semibold text-text-primary">Queue ({queue.length})</h2>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => { clearQueue(); onClose() }}>Clear</Button>
          <Button variant="icon" size="sm" onClick={onClose} aria-label="Close queue"><X className="h-4 w-4" /></Button>
        </div>
      </div>
      <ul className="overflow-y-auto p-2">
        {queue.map((item, index) => (
          <li key={item.queueId} className={cn('group flex items-center gap-2 p-2 rounded-lg hover:bg-surface-overlay', index === queueIndex && 'bg-brand-green/10')}>
            <button type="button" onClick={() => playQueueIndex(index)} className="flex flex-1 items-center gap-3 min-w-0 text-left">
              <Avatar src={item.artworkUrl} alt="" name={item.title} size="md" shape="square" />
              <span className="min-w-0">
                <span className={cn('block truncate text-body-sm font-medium', index === queueIndex ? 'text-brand-green' : 'text-text-primary')}>{item.title}</span>
                <span className="block truncate text-caption text-text-tertiary">{item.artist?.name}</span>
              </span>
            </button>
            <Button variant="icon" size="sm" disabled={index === 0} onClick={() => reorderQueue(index, index - 1)} aria-label={`Move ${item.title} up`}><ChevronUp className="h-4 w-4" /></Button>
            <Button variant="icon" size="sm" disabled={index === queue.length - 1} onClick={() => reorderQueue(index, index + 1)} aria-label={`Move ${item.title} down`}><ChevronDown className="h-4 w-4" /></Button>
            <Button variant="icon" size="sm" onClick={() => removeFromQueue(item.queueId)} aria-label={`Remove ${item.title} from queue`}><Trash2 className="h-4 w-4" /></Button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
