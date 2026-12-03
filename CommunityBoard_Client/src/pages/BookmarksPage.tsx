import { useEffect, useState, type JSX } from 'react'
import { Link } from 'react-router'
import { PostCard } from '../components/posts/PostCard'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { Pagination } from '../components/ui/Pagination'
import { PostGridSkeleton } from '../components/ui/Skeleton'
import { useCurrentUser } from '../hooks/useAuth'
import { useBookmarkIds } from '../hooks/useBookmarks'
import { useBookmarkedPosts } from '../hooks/usePosts'
import { useBookmarkStore } from '../store/useBookmarkStore'
import { toast, useUiStore } from '../store/useUiStore'

const PAGE_SIZE = 12

/** /bookmarks — login required; each account has its own bookmarks in this browser. */
export function BookmarksPage(): JSX.Element {
  const { user, isLoading } = useCurrentUser()

  if (isLoading) return <PostGridSkeleton count={3} />
  if (!user) {
    // Same page as for members, but the list is replaced by a "please log in" prompt.
    return (
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">โพสต์ที่บันทึกไว้</h1>
          <p className="mt-1 text-sm text-slate-500">ต้องเข้าสู่ระบบก่อนจึงจะบันทึกและดูโพสต์ที่บันทึกไว้ได้</p>
        </div>
        <EmptyState
          title="กรุณาเข้าสู่ระบบ"
          description="โพสต์ที่บันทึกไว้จะแยกตามบัญชี เข้าสู่ระบบหรือสมัครสมาชิกเพื่อเริ่มบันทึกโพสต์"
          action={
            <div className="flex gap-2">
              <Link to="/login" state={{ from: '/bookmarks' }} className="btn btn-primary">
                เข้าสู่ระบบ
              </Link>
              <Link to="/register" state={{ from: '/bookmarks' }} className="btn btn-outline">
                สมัครสมาชิก
              </Link>
            </div>
          }
        />
      </div>
    )
  }
  return <MyBookmarks key={user.id} userId={user.id} />
}

/** Which posts are bookmarked comes from Zustand; the posts themselves come from TanStack Query. */
function MyBookmarks({ userId }: { userId: number }): JSX.Element {
  const viewMode = useUiStore((s) => s.viewMode)
  const ids = useBookmarkIds()
  const removeMany = useBookmarkStore((s) => s.removeMany)
  const clear = useBookmarkStore((s) => s.clear)
  const [requestedPage, setRequestedPage] = useState(1)
  const [confirmOpen, setConfirmOpen] = useState(false)

  // Only the posts on the current page are loaded, so any number of bookmarks works (the API allows 50 ids).
  const total = ids.length
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageIds = ids.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const { data, isPending, isError, error, refetch, isRefetching, isPlaceholderData } = useBookmarkedPosts(pageIds)

  // Forget bookmarks whose post was deleted elsewhere (the API simply doesn't return them).
  useEffect(() => {
    if (!data || isPlaceholderData) return
    const missing = pageIds.filter((id) => !data.data.some((post) => post.id === id))
    if (missing.length > 0) removeMany(userId, missing)
  }, [data, isPlaceholderData, pageIds, removeMany, userId])

  // Follow the Zustand order (most recently saved first). Removed bookmarks disappear immediately.
  const posts = pageIds.flatMap((id) => data?.data.find((post) => post.id === id) ?? [])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">โพสต์ที่บันทึกไว้</h1>
          <p className="mt-1 text-sm text-slate-500">{total} รายการ · เก็บไว้ในเบราว์เซอร์นี้ แยกตามบัญชี</p>
        </div>
        {total > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setConfirmOpen(true)}>
            ล้างทั้งหมด
          </Button>
        )}
      </div>

      {total === 0 ? (
        <EmptyState
          title="ยังไม่มีโพสต์ที่บันทึกไว้"
          description="กดไอคอนบุ๊กมาร์กบนโพสต์เพื่อเก็บไว้อ่านภายหลัง"
          action={
            <Link to="/posts" className="btn btn-primary">
              ไปที่กระดานโพสต์
            </Link>
          }
        />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : isPending || posts.length === 0 ? (
        <PostGridSkeleton count={Math.min(pageIds.length, 6)} viewMode={viewMode} />
      ) : (
        <div className={viewMode === 'grid' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-3'}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} viewMode={viewMode} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination meta={{ page, limit: PAGE_SIZE, total, totalPages }} onPageChange={setRequestedPage} />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="ล้างโพสต์ที่บันทึกไว้ทั้งหมด?"
        message={`โพสต์ที่บันทึกไว้ ${total} รายการจะถูกนำออกจากรายการของคุณ (ตัวโพสต์ไม่ถูกลบ)`}
        confirmLabel="ล้างทั้งหมด"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          clear(userId)
          setConfirmOpen(false)
          toast.success('ล้างโพสต์ที่บันทึกไว้ทั้งหมดแล้ว')
        }}
      />
    </div>
  )
}
