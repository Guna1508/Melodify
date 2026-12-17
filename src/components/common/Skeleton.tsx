/**
 * Skeleton Loading Components
 */

import { cn } from '@/utils/helpers'

interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'card' | 'square'
  width?: string | number
  height?: string | number
  className?: string
  aspectRatio?: number
}

export function Skeleton({ variant = 'rectangular', width, height, className, aspectRatio }: SkeletonProps) {
  const baseStyle = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
    aspectRatio,
  }

  const variantClasses = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
    card: 'rounded-xl',
    square: 'rounded-lg',
  }

  return (
    <div
      className={cn(
        'bg-surface-highlight animate-pulse',
        variantClasses[variant],
        className
      )}
      style={baseStyle}
      aria-hidden="true"
    />
  )
}

export function SkeletonText({ lines = 3, className, ...props }: { lines?: number } & Omit<SkeletonProps, 'variant'>) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} variant="text" width={i === lines - 1 ? '60%' : '100%'} {...props} />
      ))}
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('space-y-3', className)} aria-hidden="true">
      <Skeleton variant="rectangular" width="100%" height={200} />
      <div className="space-y-2 px-1">
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" width="60%" />
        <Skeleton variant="text" width="30%" />
      </div>
    </div>
  )
}

export function SkeletonSongRow({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-3 p-2', className)} aria-hidden="true">
      <Skeleton variant="square" width={48} height={48} />
      <div className="flex-1 min-w-0 space-y-1.5">
        <Skeleton variant="text" width="70%" />
        <Skeleton variant="text" width="50%" />
      </div>
      <Skeleton variant="text" width={60} />
      <Skeleton variant="circular" width={40} height={40} />
    </div>
  )
}

export function SkeletonAlbumCard({ className }: { className?: string }) {
  return (
    <div className={cn('group cursor-pointer', className)} aria-hidden="true">
      <SkeletonAspectRatio ratio={1} className="rounded-lg mb-3">
        <Skeleton variant="square" width="100%" height="100%" />
      </SkeletonAspectRatio>
      <Skeleton variant="text" width="80%" />
      <Skeleton variant="text" width="60%" />
    </div>
  )
}

export function SkeletonArtistCard({ className }: { className?: string }) {
  return (
    <div className={cn('group cursor-pointer', className)} aria-hidden="true">
      <Skeleton variant="circular" width={80} height={80} className="mx-auto mb-3" />
      <Skeleton variant="text" width="80%" className="mx-auto text-center" />
      <Skeleton variant="text" width="50%" className="mx-auto text-center" />
    </div>
  )
}

export function SkeletonPlaylistCard({ className }: { className?: string }) {
  return (
    <div className={cn('group cursor-pointer', className)} aria-hidden="true">
      <SkeletonAspectRatio ratio={1} className="rounded-lg mb-3">
        <Skeleton variant="square" width="100%" height="100%" />
      </SkeletonAspectRatio>
      <Skeleton variant="text" width="90%" />
      <Skeleton variant="text" width="50%" />
    </div>
  )
}

export function SkeletonPlayerBar({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-4 p-2', className)} aria-hidden="true">
      <Skeleton variant="square" width={56} height={56} />
      <div className="flex-1 min-w-0 space-y-1.5">
        <Skeleton variant="text" width="40%" />
        <Skeleton variant="text" width="30%" />
        <div className="flex items-center gap-2">
          <Skeleton variant="rectangular" width="100%" height={4} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Skeleton variant="circular" width={40} height={40} />
        <Skeleton variant="circular" width={40} height={40} />
        <Skeleton variant="circular" width={40} height={40} />
      </div>
    </div>
  )
}

// Add aspect-ratio utility for skeletons
export function SkeletonAspectRatio({ ratio = 1, className, children, ...props }: { ratio?: number; children?: React.ReactNode } & Omit<SkeletonProps, 'variant' | 'height'>) {
  return (
    <div
      className={cn('relative', className)}
      style={{ aspectRatio: ratio }}
      aria-hidden="true"
    >
      {children || <Skeleton variant="rectangular" width="100%" height="100%" {...props} />}
    </div>
  )
}