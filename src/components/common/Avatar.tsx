/**
 * Avatar Component
 */

import { cn } from '@/utils/helpers'
import { getInitials, stringToColor } from '@/utils/formatters'

interface AvatarProps {
  src?: string
  alt?: string
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  shape?: 'circle' | 'square'
  className?: string
}

const sizeClasses = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
  '2xl': 'h-24 w-24 text-xl',
}

const shapeClasses = {
  circle: 'rounded-full',
  square: 'rounded-lg',
}

export function Avatar({ src, alt, name, size = 'md', shape = 'circle', className }: AvatarProps) {
  const hasImage = Boolean(src)

  if (hasImage) {
    return (
      <img
        src={src}
        alt={alt || name || 'Avatar'}
        className={cn(sizeClasses[size], shapeClasses[shape], 'object-cover', className)}
        loading="lazy"
      />
    )
  }

  const initials = name ? getInitials(name) : '?'
  const bgColor = name ? stringToColor(name) : 'var(--color-border-default)'

  return (
    <div
      className={cn(
        sizeClasses[size],
        shapeClasses[shape],
        'flex items-center justify-center font-medium text-text-primary',
        'bg-surface-highlight',
        className
      )}
      style={{ backgroundColor: bgColor }}
      aria-label={name ? `${name}'s avatar` : 'Default avatar'}
    >
      {initials}
    </div>
  )
}

export function AvatarGroup({
  avatars,
  max = 5,
  size = 'md',
  className,
}: {
  avatars: Array<{ src?: string; alt?: string; name?: string }>
  max?: number
  size?: AvatarProps['size']
  className?: string
}) {
  const visible = avatars.slice(0, max)
  const remaining = avatars.length - max

  return (
    <div className={cn('flex -space-x-2', className)} aria-label={`${avatars.length} people`}>
      {visible.map((avatar, index) => (
        <Avatar
          key={index}
          src={avatar.src}
          alt={avatar.alt}
          name={avatar.name}
          size={size}
          className="border-2 border-surface-base ring-1 ring-border-subtle"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            sizeClasses[size],
            'rounded-full',
            'flex items-center justify-center font-medium text-text-secondary',
            'bg-surface-highlight border-2 border-surface-base ring-1 ring-border-subtle'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  )
}