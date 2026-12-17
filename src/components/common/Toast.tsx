/**
 * Toast Component & Toaster
 */

import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { cn } from '@/utils/helpers'
import type { Toast } from '@/types/ui'

const toastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const toastColors = {
  success: 'border-semantic-success bg-semantic-success/10',
  error: 'border-semantic-error bg-semantic-error/10',
  warning: 'border-semantic-warning bg-semantic-warning/10',
  info: 'border-semantic-info bg-semantic-info/10',
}

interface ToastProps {
  toast: Toast
  onClose: (id: string) => void
}

export function ToastComponent({ toast, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isExiting, setIsExiting] = useState(false)

  const Icon = toastIcons[toast.type]

  useEffect(() => {
    setIsVisible(true)
    const timer = setTimeout(() => {
      setIsExiting(true)
      setTimeout(() => onClose(toast.id), 200)
    }, toast.duration ?? 4000)

    return () => clearTimeout(timer)
  }, [toast, onClose])

  if (!isVisible) return null

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-xl border shadow-elevation-2',
        'animate-slide-in-right',
        isExiting && 'animate-fade-out animate-scale-out',
        toastColors[toast.type]
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="flex-shrink-0 mt-0.5 text-lg">
        <Icon className={cn('h-5 w-5', {
          success: 'text-semantic-success',
          error: 'text-semantic-error',
          warning: 'text-semantic-warning',
          info: 'text-semantic-info',
        })} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-text-primary">{toast.title}</p>
        {toast.message && (
          <p className="mt-0.5 text-body-sm text-text-secondary">{toast.message}</p>
        )}
        {toast.action && (
          <button
            className="mt-2 text-body-sm font-medium text-brand-green hover:underline"
            onClick={() => {
              toast.action?.onClick()
              onClose(toast.id)
            }}
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        className="flex-shrink-0 text-text-tertiary hover:text-text-primary"
        onClick={() => onClose(toast.id)}
        aria-label="Dismiss toast"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  )
}

interface ToasterProps {
  toasts: Toast[]
  onClose: (id: string) => void
}

export function Toaster({ toasts, onClose }: ToasterProps) {
  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-6 right-6 z-toast flex flex-col gap-2 w-96 max-w-[calc(100vw-2rem)]"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastComponent key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  )
}