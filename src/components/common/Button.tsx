/**
 * Button Component
 */

import { forwardRef, ButtonHTMLAttributes, ElementType, ComponentPropsWithoutRef } from 'react'
import { cn } from '@/utils/helpers'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
  asChild?: boolean
}

type PolymorphicButtonProps<T extends ElementType = 'button'> = ButtonProps & {
  as?: T
} & Omit<ComponentPropsWithoutRef<T>, keyof ButtonProps>

export const Button = forwardRef<HTMLButtonElement, PolymorphicButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className,
      style,
      as: Component = 'button',
      asChild = false,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center gap-2 font-medium rounded-full
      transition-all duration-fast ease-standard
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green
      focus-visible:ring-offset-2 focus-visible:ring-offset-surface-base
      disabled:opacity-50 disabled:cursor-not-allowed
      active:scale-[0.98]
    `

    const variantStyles = {
      primary: 'bg-brand-green text-surface-base hover:bg-brand-green-hover active:bg-brand-green-muted',
      secondary: 'bg-surface-overlay text-text-primary hover:bg-surface-highlight active:bg-surface-press border border-border-subtle',
      ghost: 'bg-transparent text-text-secondary hover:bg-surface-overlay hover:text-text-primary active:bg-surface-highlight',
      danger: 'bg-semantic-error/20 text-semantic-error hover:bg-semantic-error/30 active:bg-semantic-error/40',
      icon: 'p-2 rounded-full',
    }

    const sizeStyles = {
      sm: 'px-3 py-1.5 text-body-sm gap-1.5',
      md: 'px-4 py-2 text-body-sm gap-2',
      lg: 'px-6 py-3 text-body-md gap-2',
    }

    const widthStyle = fullWidth ? 'w-full' : ''

    const sharedProps = {
      className: cn(baseStyles, variantStyles[variant], sizeStyles[size], widthStyle, className),
      style,
      disabled: disabled || loading,
      ref,
      ...props,
    }

    const content = loading ? (
      <svg
        className="animate-spin h-4 w-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    ) : (
      <>
        {leftIcon && !loading && <span className="flex-shrink-0">{leftIcon}</span>}
        {children}
        {rightIcon && !loading && <span className="flex-shrink-0">{rightIcon}</span>}
      </>
    )

    if (asChild && typeof Component === 'string') {
      return <button {...sharedProps}>{content}</button>
    }

    return <Component {...sharedProps}>{content}</Component>
  }
)

Button.displayName = 'Button'