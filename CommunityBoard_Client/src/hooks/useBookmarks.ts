import { useBookmarkStore } from '../store/useBookmarkStore'
import { useCurrentUser } from './useAuth'

/** Stable reference, so the selector doesn't cause extra re-renders when there are no bookmarks. */
const NO_BOOKMARKS: number[] = []

/** The logged-in user's bookmarked post IDs, most recent first (empty when logged out). */
export function useBookmarkIds(): number[] {
  const { user } = useCurrentUser()
  return useBookmarkStore((s) => (user ? (s.byUser[user.id] ?? NO_BOOKMARKS) : NO_BOOKMARKS))
}
