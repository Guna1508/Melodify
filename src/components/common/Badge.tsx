/**
 * Badge Component
 */

import { cn } from '@/utils/helpers'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  dot?: boolean
  dotColor?: string
}

export function Badge({
  children,
  variant = 'primary',
  size = 'md',
  dot,
  dotColor,
  className,
  ...props
}: BadgeProps) {
  const variantStyles = {
    primary: 'bg-brand-green/10 text-brand-green border border-brand-green/20',
    secondary: 'bg-brand-blue/10 text-brand-blue border border-brand-blue/20',
    outline: 'bg-transparent text-text-secondary border border-border-subtle',
    success: 'bg-brand-green/10 text-brand-green border border-brand-green/20',
    warning: 'bg-brand-amber/10 text-brand-amber border border-brand-amber/20',
    danger: 'bg-brand-red/10 text-brand-red border border-brand-red/20',
  }

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-caption gap-1.5',
    lg: 'px-3 py-1.5 text-body-sm gap-2',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', dotColor || `bg-current`)} />}
      {children}
    </span>
  )
}