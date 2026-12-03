import { MutationCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from '../api/http'
import { useAuthStore } from '../store/useAuthStore'
import { toast } from '../store/useUiStore'

// Typed `meta` for mutations: forms that render their own inline error can opt out of the global toast.
declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: { skipGlobalErrorToast?: boolean }
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Don't retry client errors (400/401/403/404); retry network/5xx twice.
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return false
        return failureCount < 2
      },
    },
  },
  // Global feedback for every failed mutation (forms also show field-level errors).
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.skipGlobalErrorToast) return
      toast.error(error instanceof ApiError ? error.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด')
    },
  }),
})

// When the session changes (login / logout / expired token):
// - logout: drop the cached profile so nothing of the previous user lingers;
// - always: refetch posts, because `likedByMe` depends on who is viewing.
// Bookmarks need nothing here: they live in Zustand, keyed by user id (see useBookmarkIds).
useAuthStore.subscribe((state, prev) => {
  if (state.token === prev.token) return
  if (state.token === null) queryClient.removeQueries({ queryKey: ['auth'] })
  void queryClient.invalidateQueries({ queryKey: ['posts'] })
})
