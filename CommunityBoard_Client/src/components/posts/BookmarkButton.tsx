import type { JSX } from 'react'
import { useCurrentUser, useRequireLogin } from '../../hooks/useAuth'
import { useBookmarkIds } from '../../hooks/useBookmarks'
import { useBookmarkStore } from '../../store/useBookmarkStore'
import { toast } from '../../store/useUiStore'
import { BookmarkIcon } from '../ui/Icons'

/** Saves / removes a bookmark in Zustand (persisted to LocalStorage, no API call). Logged out -> /login. */
export function BookmarkButton({
  postId,
  withLabel = false,
  className = '',
}: {
  postId: number
  withLabel?: boolean
  className?: string
}): JSX.Element {
  const { user } = useCurrentUser()
  const requireLogin = useRequireLogin()
  const toggle = useBookmarkStore((s) => s.toggle)
  const isBookmarked = useBookmarkIds().includes(postId)

  const handleClick = (): void => {
    if (!requireLogin()) return
    if (!user) {
      // There is a token, but the profile (and so the user id) hasn't loaded yet.
      toast.info('กำลังโหลดข้อมูลบัญชี กรุณาลองอีกครั้ง')
      return
    }
    toast.info(toggle(user.id, postId) ? 'บันทึกโพสต์ไว้แล้ว' : 'นำออกจากรายการที่บันทึกแล้ว')
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={isBookmarked}
      aria-label={isBookmarked ? 'นำออกจากที่บันทึกไว้' : 'บันทึกโพสต์'}
      title={isBookmarked ? 'นำออกจากที่บันทึกไว้' : 'บันทึกโพสต์'}
      className={`btn ${withLabel ? '' : 'btn-circle btn-sm'} ${isBookmarked ? 'btn-primary btn-soft' : 'btn-ghost text-slate-500'} ${className}`}
    >
      <BookmarkIcon className="size-4" fill={isBookmarked ? 'currentColor' : 'none'} />
      {withLabel && (isBookmarked ? 'บันทึกแล้ว' : 'บันทึก')}
    </button>
  )
}
