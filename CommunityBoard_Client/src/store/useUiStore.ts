import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PostFilters } from '../types/post'

/*
 * CLIENT state only (Single Source of Truth split):
 *   - Zustand  -> UI state: filters, view mode, open modal, toasts
 *   - TanStack Query -> SERVER state: posts, stats (never copied into this store)
 * Filters live here and become part of the query key, so changing them makes
 * TanStack Query fetch / reuse the right cache entry automatically.
 */

export type FilterScope = 'board' | 'admin'
export type ViewMode = 'grid' | 'list'
export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

export type PostFormModal = { mode: 'create' } | { mode: 'edit'; postId: number } | null

export const DEFAULT_FILTERS: PostFilters = {
  search: '',
  status: '',
  category: '',
  sort: 'newest',
  page: 1,
  limit: 12,
}

interface UiState {
  filters: Record<FilterScope, PostFilters>
  viewMode: ViewMode
  postFormModal: PostFormModal
  mobileNavOpen: boolean
  toasts: Toast[]

  /** Any filter change other than `page` resets to page 1. */
  setFilters: (scope: FilterScope, patch: Partial<PostFilters>) => void
  resetFilters: (scope: FilterScope) => void
  setViewMode: (mode: ViewMode) => void
  openCreateModal: () => void
  openEditModal: (postId: number) => void
  closePostModal: () => void
  setMobileNavOpen: (open: boolean) => void
  pushToast: (type: ToastType, message: string) => void
  dismissToast: (id: number) => void
}

let toastSeq = 0

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      filters: { board: DEFAULT_FILTERS, admin: { ...DEFAULT_FILTERS, limit: 10 } },
      viewMode: 'grid',
      postFormModal: null,
      mobileNavOpen: false,
      toasts: [],

      setFilters: (scope, patch) =>
        set((state) => {
          const current = state.filters[scope]
          const resetPage = Object.keys(patch).some((key) => key !== 'page')
          return {
            filters: {
              ...state.filters,
              [scope]: { ...current, ...patch, page: resetPage ? 1 : (patch.page ?? current.page) },
            },
          }
        }),
      resetFilters: (scope) =>
        set((state) => ({
          filters: { ...state.filters, [scope]: { ...DEFAULT_FILTERS, limit: state.filters[scope].limit } },
        })),
      setViewMode: (viewMode) => set({ viewMode }),
      openCreateModal: () => set({ postFormModal: { mode: 'create' } }),
      openEditModal: (postId) => set({ postFormModal: { mode: 'edit', postId } }),
      closePostModal: () => set({ postFormModal: null }),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      pushToast: (type, message) => {
        const id = ++toastSeq
        set({ toasts: [...get().toasts, { id, type, message }] })
        window.setTimeout(() => get().dismissToast(id), 4000)
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
    }),
    {
      name: 'communityboard-ui',
      // Persist only durable preferences, not transient UI.
      partialize: (state) => ({ viewMode: state.viewMode }),
    },
  ),
)

/** Convenience for non-React code (e.g. QueryClient callbacks). */
export const toast = {
  success: (message: string): void => useUiStore.getState().pushToast('success', message),
  error: (message: string): void => useUiStore.getState().pushToast('error', message),
  info: (message: string): void => useUiStore.getState().pushToast('info', message),
}
