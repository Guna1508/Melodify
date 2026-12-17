/**
 * Dropdown Component
 */

import { useState, useRef, useEffect, Fragment } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/utils/helpers'
import { ChevronDown, Check } from 'lucide-react'
import type { DropdownItem, DropdownProps } from '@/types/ui'

export function Dropdown({ trigger, items, align = 'start' }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)
  const rect = triggerRef.current?.getBoundingClientRect()
  const position: React.CSSProperties = rect
    ? {
        ...(align === 'start' ? { left: rect.left } : { right: window.innerWidth - rect.right }),
        ...(rect.bottom > window.innerHeight / 2 ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
      }
    : {}

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(event.target as Node)) {
          setIsOpen(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return

      if (event.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleItemClick = (item: DropdownItem) => {
    item.onClick()
    if (!item.disabled) setIsOpen(false)
  }

  const dropdownContent = isOpen ? (
    <div
      ref={dropdownRef}
      className="fixed z-popover mt-1.5 min-w-[180px] bg-surface-elevated rounded-lg border border-border-subtle shadow-elevation-3 animate-fade-in animate-scale-in"
      role="menu"
      // React events bubble through portals: keep menu clicks away from a surrounding link
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      style={position}
    >
      <div className="py-1" role="none">
        {items.map((item, index) => (
          <button
            key={index}
            role="menuitem"
            tabIndex={-1}
            disabled={item.disabled}
            onClick={() => handleItemClick(item)}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 text-body-sm text-text-primary',
              'transition-colors duration-fast',
              'hover:bg-surface-overlay focus:bg-surface-overlay focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              item.variant === 'danger' && 'text-semantic-error hover:bg-semantic-error/10',
              'first:rounded-t-lg last:rounded-b-lg'
            )}
          >
            {item.icon && <span className="flex-shrink-0 h-5 w-5">{item.icon}</span>}
            <span className="flex-1 text-left">{item.label}</span>
            {item.shortcut && (
              <kbd className="flex-shrink-0 px-1.5 py-0.5 text-caption text-text-tertiary bg-surface-highlight rounded">
                {item.shortcut}
              </kbd>
            )}
          </button>
        ))}
      </div>
    </div>
  ) : null

  return (
    <Fragment>
      <div
        ref={triggerRef}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(!isOpen) }}
        className="flex items-center gap-1"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {trigger}
      </div>
      {typeof window !== 'undefined' ? createPortal(dropdownContent, document.body) : null}
    </Fragment>
  )
}

interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
  disabled?: boolean
  error?: boolean
  label?: string
}

export function Select({ value, onChange, options, placeholder, className, disabled, error, label }: SelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const selectRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('w-full', className)} ref={selectRef}>
      {label && (
        <label className="block text-body-sm font-medium text-text-secondary mb-1.5">{label}</label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={cn(
          'w-full flex items-center justify-between px-4 py-2.5 bg-surface-overlay border rounded-lg',
          'transition-all duration-fast ease-standard',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-green',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          error
            ? 'border-semantic-error focus-visible:ring-semantic-error focus-visible:border-transparent'
            : 'border-border-subtle focus-visible:border-transparent'
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={cn('truncate', value ? 'text-text-primary' : 'text-text-tertiary')}>
          {value ? options.find((o) => o.value === value)?.label : placeholder}
        </span>
        <ChevronDown className={cn('h-4 w-4 flex-shrink-0 ml-2 text-text-tertiary', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div
          className="fixed z-popover mt-1.5 w-full max-h-60 overflow-auto bg-surface-elevated rounded-lg border border-border-subtle shadow-elevation-3 animate-fade-in animate-scale-in"
          role="listbox"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={value === option.value}
              disabled={option.disabled}
              onClick={() => {
                if (!option.disabled) {
                  onChange(option.value)
                  setIsOpen(false)
                }
              }}
              className={cn(
                'w-full px-4 py-2 text-body-sm text-left',
                'transition-colors duration-fast',
                'hover:bg-surface-overlay focus:bg-surface-overlay focus:outline-none',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                value === option.value
                  ? 'bg-brand-green/10 text-brand-green font-medium'
                  : 'text-text-primary'
              )}
            >
              <span className="flex items-center gap-2">
                {value === option.value && <Check className="h-4 w-4 flex-shrink-0" />}
                {option.label}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}