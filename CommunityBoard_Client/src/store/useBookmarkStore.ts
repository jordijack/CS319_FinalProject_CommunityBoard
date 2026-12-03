import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const STORAGE_KEY = 'communityboard-bookmarks'

interface BookmarkState {
  /** Bookmarked post IDs per account: { [userId]: postIds }, most recently saved first. */
  byUser: Record<string, number[]>
  /** Returns whether the post is bookmarked after the toggle. */
  toggle: (userId: number, postId: number) => boolean
  /** Removes posts from one account's bookmarks. */
  removeMany: (userId: number, postIds: number[]) => void
  clear: (userId: number) => void
  /** Deleted posts can't stay bookmarked by any account in this browser. */
  removeEverywhere: (postIds: number[]) => void
}

/**
 * CLIENT state: bookmarks, persisted to LocalStorage.
 * Only post IDs are stored. The posts themselves are SERVER state and stay in TanStack Query
 * (`useBookmarkedPosts`), so no database data is duplicated here.
 * Keyed by user id, so accounts sharing a browser each see their own bookmarks.
 */
export const useBookmarkStore = create<BookmarkState>()(
  persist(
    (set, get) => ({
      byUser: {},
      toggle: (userId, postId) => {
        const ids = get().byUser[userId] ?? []
        const wasBookmarked = ids.includes(postId)
        const next = wasBookmarked ? ids.filter((id) => id !== postId) : [postId, ...ids]
        set({ byUser: { ...get().byUser, [userId]: next } })
        return !wasBookmarked
      },
      removeMany: (userId, postIds) => {
        const ids = get().byUser[userId] ?? []
        set({ byUser: { ...get().byUser, [userId]: ids.filter((id) => !postIds.includes(id)) } })
      },
      clear: (userId) => set({ byUser: { ...get().byUser, [userId]: [] } }),
      removeEverywhere: (postIds) =>
        set({
          byUser: Object.fromEntries(
            Object.entries(get().byUser).map(([userId, ids]) => [userId, ids.filter((id) => !postIds.includes(id))]),
          ),
        }),
    }),
    { name: STORAGE_KEY },
  ),
)

// Keep open tabs in sync. Without this, a tab holding an old list would overwrite bookmarks
// saved in another tab. (`storage` events only fire in the other tabs.)
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY && event.newValue !== null) void useBookmarkStore.persist.rehydrate()
})
