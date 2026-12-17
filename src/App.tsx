/**
 * Main App Component
 */

import { RouterProvider } from 'react-router-dom'
import { routes } from '@/routes'
import { createBrowserRouter } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { useEffect } from 'react'
import { useTheme } from '@/hooks/useTheme'

const router = createBrowserRouter(routes)

export default function App() {
  const { initialize } = useAuthStore()

  useTheme()

  // Initialize auth on app mount
  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <RouterProvider router={router} fallbackElement={<div className="min-h-screen flex items-center justify-center bg-surface-base" />} />
  )
}