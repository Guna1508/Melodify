/**
 * Admin Route Component
 */

import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { Skeleton } from '@/components/common/Skeleton'

export function AdminRoute() {
  const { profile, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Skeleton variant="card" width={400} height={200} />
      </div>
    )
  }

  if (!profile?.is_admin) {
    return <Navigate to="/home" replace />
  }

  return <Outlet />
}