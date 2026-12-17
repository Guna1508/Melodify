/**
 * Seek bar
 */

import { cn } from '@/utils/helpers'
import { formatDuration } from '@/utils/formatters'

interface ProgressBarProps {
  progress: number
  duration: number
  onSeek: (time: number) => void
  className?: string
}

export function ProgressBar({ progress, duration, onSeek, className }: ProgressBarProps) {
  return (
    <div className={cn('flex items-center gap-2 text-caption text-text-tertiary tabular-nums', className)}>
      <span className="w-10 text-right">{formatDuration(progress)}</span>
      <input
        type="range"
        min={0}
        max={duration || 1}
        step={0.1}
        value={Math.min(progress, duration || 0)}
        disabled={!duration}
        onChange={(e) => onSeek(Number(e.target.value))}
        aria-label="Playback progress"
        aria-valuetext={`${formatDuration(progress)} of ${formatDuration(duration)}`}
        className="flex-1 min-w-0 h-1 cursor-pointer accent-brand-green"
      />
      <span className="w-10">{formatDuration(duration)}</span>
    </div>
  )
}
