import type { JSX } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCurrentUser } from '../../hooks/useAuth'
import { useCreatePost, usePost, useUpdatePost } from '../../hooks/usePosts'
import { useUiStore } from '../../store/useUiStore'
import { ErrorState } from '../ui/ErrorState'
import { Modal } from '../ui/Modal'
import { Skeleton } from '../ui/Skeleton'
import { PostForm, type PostFormValues } from './PostForm'

/** Global create/edit modal. Which one is open is CLIENT state (Zustand). */
export function PostFormModal(): JSX.Element {
  const modal = useUiStore((s) => s.postFormModal)
  const close = useUiStore((s) => s.closePostModal)
  const { user } = useCurrentUser()

  return (
    <Modal open={modal !== null} title={modal?.mode === 'edit' ? 'แก้ไขโพสต์' : 'สร้างโพสต์ใหม่'} onClose={close}>
      {modal !== null && !user ? (
        <LoginRequired onDone={close} />
      ) : (
        <>
          {modal?.mode === 'create' && <CreatePostForm onDone={close} />}
          {modal?.mode === 'edit' && <EditPostForm key={modal.postId} postId={modal.postId} onDone={close} />}
        </>
      )}
    </Modal>
  )
}

function LoginRequired({ onDone }: { onDone: () => void }): JSX.Element {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <p className="text-slate-600">ต้องเข้าสู่ระบบก่อนจึงจะสร้างหรือแก้ไขโพสต์ได้</p>
      <div className="flex gap-2">
        <Link to="/login" onClick={onDone} className="btn btn-primary">
          เข้าสู่ระบบ
        </Link>
        <Link to="/register" onClick={onDone} className="btn btn-outline">
          สมัครสมาชิก
        </Link>
      </div>
    </div>
  )
}

function CreatePostForm({ onDone }: { onDone: () => void }): JSX.Element {
  const { user } = useCurrentUser()
  const createPost = useCreatePost()
  const navigate = useNavigate()

  const submit = (v: PostFormValues): void =>
    createPost.mutate(
      { title: v.title.trim(), content: v.content.trim(), category: v.category, status: v.status },
      {
        onSuccess: (post) => {
          onDone()
          void navigate(`/posts/${post.id}`)
        },
      },
    )

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-slate-500">
        โพสต์ในชื่อ <span className="font-medium text-slate-700">{user?.displayName}</span>
      </p>
      <PostForm
        mode="create"
        submitting={createPost.isPending}
        serverError={createPost.error}
        onSubmit={submit}
        onCancel={onDone}
      />
    </div>
  )
}

function EditPostForm({ postId, onDone }: { postId: number; onDone: () => void }): JSX.Element {
  const { data: post, isPending, isError, error, refetch, isRefetching } = usePost(postId)
  const updatePost = useUpdatePost()

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} retrying={isRefetching} />

  const submit = (v: PostFormValues): void =>
    updatePost.mutate(
      { id: postId, payload: { title: v.title.trim(), content: v.content.trim(), category: v.category } },
      { onSuccess: onDone },
    )

  return (
    <PostForm
      mode="edit"
      initial={post}
      submitting={updatePost.isPending}
      serverError={updatePost.error}
      onSubmit={submit}
      onCancel={onDone}
    />
  )
}
