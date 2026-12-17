/**
 * UI Store (Zustand)
 * Global UI state management
 */

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Toast } from '@/types/ui'

interface ModalState {
  isOpen: boolean
  type: string | null
  data: unknown
}

interface SidebarState {
  isOpen: boolean
  isCollapsed: boolean
}

interface UIState {
  // Modals
  modal: ModalState
  openModal: (type: string, data?: unknown) => void
  closeModal: () => void

  // Sidebars
  leftSidebar: SidebarState
  rightSidebar: SidebarState
  toggleLeftSidebar: () => void
  toggleRightSidebar: () => void
  collapseLeftSidebar: () => void
  expandLeftSidebar: () => void
  setLeftSidebarOpen: (open: boolean) => void
  setRightSidebarOpen: (open: boolean) => void

  // Toasts
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => string
  removeToast: (id: string) => void
  clearToasts: () => void

  // Loading states
  globalLoading: boolean
  setGlobalLoading: (loading: boolean) => void

  // Viewport
  viewport: 'mobile' | 'tablet' | 'desktop' | 'wide'
  setViewport: (viewport: 'mobile' | 'tablet' | 'desktop' | 'wide') => void

  // Search
  searchQuery: string
  setSearchQuery: (query: string) => void
  clearSearchQuery: () => void

  // Current page context
  currentPage: string
  setCurrentPage: (page: string) => void

  // Mini player visibility
  isMiniPlayerVisible: boolean
  setMiniPlayerVisible: (visible: boolean) => void

  // Theme
  theme: 'light' | 'dark' | 'system'
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  toggleTheme: () => void
}

const STORAGE_KEY = 'melodify_ui_state'

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      // Initial state
      modal: { isOpen: false, type: null, data: null },

      leftSidebar: { isOpen: true, isCollapsed: false },
      rightSidebar: { isOpen: false, isCollapsed: false },

      toasts: [],

      globalLoading: false,

      viewport: 'desktop',

      searchQuery: '',

      currentPage: '/',

      isMiniPlayerVisible: true,

      // Theme
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : state.theme === 'light' ? 'dark' : 'system',
        })),

      // Actions
      openModal: (type, data) => set({ modal: { isOpen: true, type, data } }),

      closeModal: () => set({ modal: { isOpen: false, type: null, data: null } }),

      toggleLeftSidebar: () =>
        set((state) => ({
          leftSidebar: { ...state.leftSidebar, isOpen: !state.leftSidebar.isOpen },
        })),

      toggleRightSidebar: () =>
        set((state) => ({
          rightSidebar: { ...state.rightSidebar, isOpen: !state.rightSidebar.isOpen },
        })),

      collapseLeftSidebar: () =>
        set((state) => ({
          leftSidebar: { ...state.leftSidebar, isCollapsed: true },
        })),

      expandLeftSidebar: () =>
        set((state) => ({
          leftSidebar: { ...state.leftSidebar, isCollapsed: false },
        })),

      setLeftSidebarOpen: (open) =>
        set((state) => ({
          leftSidebar: { ...state.leftSidebar, isOpen: open },
        })),

      setRightSidebarOpen: (open) =>
        set((state) => ({
          rightSidebar: { ...state.rightSidebar, isOpen: open },
        })),

      addToast: (toast) => {
        const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`
        const newToast = { ...toast, id, duration: toast.duration ?? 4000 }
        set((state) => ({
          toasts: [...state.toasts.slice(-4), newToast], // Max 5 toasts
        }))
        return id
      },

      removeToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),

      clearToasts: () => set({ toasts: [] }),

      setGlobalLoading: (loading) => set({ globalLoading: loading }),

      setViewport: (viewport) => set({ viewport }),

      setSearchQuery: (query) => set({ searchQuery: query }),

      clearSearchQuery: () => set({ searchQuery: '' }),

      setCurrentPage: (page) => set({ currentPage: page }),

      setMiniPlayerVisible: (visible) => set({ isMiniPlayerVisible: visible }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        leftSidebar: state.leftSidebar,
        rightSidebar: state.rightSidebar,
        viewport: state.viewport,
        isMiniPlayerVisible: state.isMiniPlayerVisible,
        theme: state.theme,
      }),
    }
  )
)