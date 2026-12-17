/**
 * Toaster Provider Component
 * Connects the Toaster to the UIStore
 */

import { useUIStore } from '@/stores/uiStore'
import { ToastComponent } from './Toast'

export function ToasterProvider() {
  const { toasts, removeToast } = useUIStore()

  return (
    <div
      className="fixed bottom-6 right-6 z-toast flex flex-col gap-2 w-96 max-w-[calc(100vw-2rem)]"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => (
        <ToastComponent key={toast.id} toast={toast} onClose={removeToast} />
      ))}
    </div>
  )
}