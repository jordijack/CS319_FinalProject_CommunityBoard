import type { JSX } from 'react'
import { useUpdatePostStatus } from '../../hooks/usePosts'
import { STATUS_LABEL } from '../../lib/format'
import { POST_STATUSES, type Post, type PostStatus } from '../../types/post'

/** Inline status changer -> PATCH /api/posts/:id/status (optimistic). */
export function StatusSelect({ post, className = '' }: { post: Post; className?: string }): JSX.Element {
  const updateStatus = useUpdatePostStatus()

  return (
    <select
      aria-label={`เปลี่ยนสถานะของ ${post.title}`}
      value={post.status}
      disabled={updateStatus.isPending}
      onChange={(e) => updateStatus.mutate({ id: post.id, status: e.target.value as PostStatus })}
      className={`select select-sm w-auto ${className}`}
    >
      {POST_STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  )
}
