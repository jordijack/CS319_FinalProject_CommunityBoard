import { useState, type JSX } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/http'
import { StatusSelect } from '../components/posts/StatusSelect'
import { CategoryBadge, StatusBadge } from '../components/ui/Badges'
import { Button } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'
import { ArrowLeftIcon, EditIcon, HeartIcon, TrashIcon } from '../components/ui/Icons'
import { PostDetailSkeleton } from '../components/ui/Skeleton'
import { BookmarkButton } from '../components/posts/BookmarkButton'
import { useDeletePost, useToggleLike, usePost } from '../hooks/usePosts'
import { formatDateTime, formatRelative } from '../lib/format'
import { useCurrentUser, useRequireLogin } from '../hooks/useAuth'
import { useUiStore } from '../store/useUiStore'

/** Dynamic detail page: /posts/:id */
export function PostDetailPage(): JSX.Element {
  const { id: rawId } = useParams()
  const id = Number(rawId)
  const validId = Number.isInteger(id) && id > 0

  const navigate = useNavigate()
  const { user } = useCurrentUser()
  const requireLogin = useRequireLogin()
  const openEditModal = useUiStore((s) => s.openEditModal)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const { data: post, isPending, isError, error, refetch, isRefetching } = usePost(id)
  const like = useToggleLike(id)
  const deletePost = useDeletePost()

  const back = (
    <Link to="/posts" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
      <ArrowLeftIcon className="size-4" /> กลับไปกระดานโพสต์
    </Link>
  )

  if (!validId || (isError && error instanceof ApiError && error.isNotFound)) {
    return (
      <div className="flex flex-col gap-6">
        {back}
        <EmptyState
          title="ไม่พบโพสต์นี้"
          description={`โพสต์ #${rawId ?? ''} อาจถูกลบไปแล้วหรือไม่มีอยู่จริง`}
          action={<Button onClick={() => void navigate('/posts')}>ไปที่กระดานโพสต์</Button>}
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      {back}

      {isPending ? (
        <PostDetailSkeleton />
      ) : isError ? (
        <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />
      ) : (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={post.category} />
            <StatusBadge status={post.status} />
            <span className="ml-auto font-mono text-xs text-slate-400">#{post.id}</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">{post.title}</h1>
          <p className="mt-2 text-sm text-slate-500">
            โดย <span className="font-medium text-slate-700">{post.authorName}</span> ·{' '}
            <time dateTime={post.createdAt} title={formatDateTime(post.createdAt)}>
              {formatRelative(post.createdAt)}
            </time>
          </p>

          <div className="mt-6 whitespace-pre-wrap leading-relaxed text-slate-700">{post.content}</div>

          <dl className="mt-8 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-400">สร้างเมื่อ</dt>
              <dd className="text-slate-700">{formatDateTime(post.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-slate-400">แก้ไขล่าสุด</dt>
              <dd className="text-slate-700">{formatDateTime(post.updatedAt)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => requireLogin() && like.mutate(!post.likedByMe)}
                aria-pressed={post.likedByMe}
                title={post.likedByMe ? 'กดอีกครั้งเพื่อเลิกถูกใจ' : undefined}
                className={`btn btn-error flex-1 sm:flex-none ${post.likedByMe ? 'btn-soft' : 'btn-outline'}`}
              >
                <HeartIcon className="size-4" fill={post.likedByMe ? 'currentColor' : 'none'} />
                {post.likedByMe ? 'ถูกใจแล้ว' : 'ถูกใจ'} <span className="tabular-nums">{post.likes}</span>
              </button>
              <BookmarkButton postId={post.id} withLabel className="flex-1 sm:flex-none" />
            </div>
            {/* Any logged-in user can manage any post (no roles); guests only see like & bookmark */}
            {user && (
              <>
                <div className="flex items-center gap-2 sm:ml-auto">
                  <span className="text-sm text-slate-500">สถานะ</span>
                  <StatusSelect post={post} />
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => openEditModal(post.id)} className="flex-1 sm:flex-none">
                    <EditIcon className="size-4" /> แก้ไข
                  </Button>
                  <Button variant="danger" onClick={() => setConfirmOpen(true)} className="flex-1 sm:flex-none">
                    <TrashIcon className="size-4" /> ลบ
                  </Button>
                </div>
              </>
            )}
          </div>

          <ConfirmDialog
            open={confirmOpen}
            title="ลบโพสต์นี้?"
            message={`“${post.title}” จะถูกลบออกจากฐานข้อมูลถาวร และไม่สามารถกู้คืนได้`}
            confirmLabel="ลบโพสต์"
            loading={deletePost.isPending}
            onCancel={() => setConfirmOpen(false)}
            onConfirm={() =>
              deletePost.mutate(post.id, {
                onSuccess: () => {
                  setConfirmOpen(false)
                  void navigate('/posts', { replace: true })
                },
              })
            }
          />
        </article>
      )}
    </div>
  )
}
