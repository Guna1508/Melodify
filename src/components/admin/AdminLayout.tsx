/**
 * Admin Layout Component
 */

import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { AdminSidebar } from './AdminSidebar'
import { AdminHeader } from './AdminHeader'
import { cn } from '@/utils/helpers'
import { useUIStore } from '@/stores/uiStore'

export function AdminLayout() {
  const { leftSidebar } = useUIStore()

  // On <body> so that modals and toasts are light too
  useEffect(() => {
    document.body.classList.add('admin-light')
    return () => document.body.classList.remove('admin-light')
  }, [])

  return (
    <div className="min-h-screen bg-surface-base flex">
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Content */}
      <main
        className={cn(
          'flex-1 flex flex-col min-w-0',
          'transition-all duration-normal ease-standard',
          leftSidebar.isCollapsed ? 'ml-[72px]' : 'ml-[72px] lg:ml-[260px]'
        )}
      >
        <AdminHeader />

        {/* Page Content */}
        <div
          className="flex-1 p-4 sm:p-6 lg:p-8 w-full max-w-7xl mx-auto"
        >
          <Outlet />
        </div>
      </main>
    </div>
  )
}