/**
 * Main Layout Component
 */

import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header, PublicHeader } from './Header'
import { MobileBottomNav } from './MobileBottomNav'
import { PlayerBar } from '@/components/player/PlayerBar'
import { PlayerEngine } from '@/components/player/PlayerEngine'
import { PlaylistModals } from '@/components/music/PlaylistModals'
import { useUIStore } from '@/stores/uiStore'
import { usePlayerStore } from '@/stores/playerStore'
import { cn } from '@/utils/helpers'

export function MainLayout() {
  const collapsed = useUIStore((s) => s.leftSidebar.isCollapsed)
  const hasTrack = usePlayerStore((s) => !!s.currentTrack)
  const { pathname } = useLocation()

  // A new page starts at the top, with no dialog left over
  useEffect(() => {
    window.scrollTo(0, 0)
    useUIStore.getState().closeModal()
  }, [pathname])

  return (
    <div className="min-h-screen bg-surface-base">
      <PlayerEngine />
      <Sidebar />
      <div className={cn('flex flex-col min-h-screen min-w-0 transition-all', collapsed ? 'lg:ml-[72px]' : 'lg:ml-[240px]')}>
        <Header />
        <main className={cn('flex-1 p-4 lg:p-6', hasTrack ? 'pb-48 lg:pb-32' : 'pb-24 lg:pb-8')}>
          <Outlet />
        </main>
      </div>
      <PlayerBar />
      <MobileBottomNav />
      <PlaylistModals />
    </div>
  )
}

export function PublicLayout() {
  return (
    <div className="min-h-screen bg-surface-base flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
