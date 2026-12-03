import type { JSX } from 'react'
import { CATEGORY_LABEL, STATUS_LABEL } from '../../lib/format'
import type { PostCategory, PostStatus } from '../../types/post'

/** DaisyUI `badge` with semantic colours per status. */
const STATUS_BADGE: Record<PostStatus, string> = {
  DRAFT: 'badge-warning',
  PUBLISHED: 'badge-success',
  ARCHIVED: 'badge-neutral',
}

const CATEGORY_BADGE: Record<PostCategory, string> = {
  ANNOUNCEMENT: 'badge-primary',
  EVENT: 'badge-secondary',
  QUESTION: 'badge-info',
  MARKETPLACE: 'badge-warning',
  LOST_AND_FOUND: 'badge-error',
}

export function StatusBadge({ status }: { status: PostStatus }): JSX.Element {
  return (
    <span className={`badge badge-soft badge-sm gap-1.5 whitespace-nowrap font-medium ${STATUS_BADGE[status]}`}>
      <span className="status status-xs bg-current" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  )
}

export function CategoryBadge({ category }: { category: PostCategory }): JSX.Element {
  return (
    <span className={`badge badge-outline badge-sm whitespace-nowrap font-medium ${CATEGORY_BADGE[category]}`}>
      {CATEGORY_LABEL[category]}
    </span>
  )
}
