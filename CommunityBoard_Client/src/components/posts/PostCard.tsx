import type { JSX } from 'react'
import { Link } from 'react-router'
import { useRequireLogin } from '../../hooks/useAuth'
import { useToggleLike } from '../../hooks/usePosts'
import { formatRelative } from '../../lib/format'
import type { ViewMode } from '../../store/useUiStore'
import type { Post } from '../../types/post'
import { CategoryBadge, StatusBadge } from '../ui/Badges'
import { HeartIcon } from '../ui/Icons'
import { BookmarkButton } from './BookmarkButton'

export function PostCard({ post, viewMode }: { post: Post; viewMode: ViewMode }): JSX.Element {
  const like = useToggleLike(post.id)
  const requireLogin = useRequireLogin()
  const isList = viewMode === 'list'

  return (
    <article className="card group relative border border-base-300 bg-base-100 transition hover:border-primary/40 hover:shadow-md">
      <div className={`card-body p-5 ${isList ? 'gap-2 sm:flex-row sm:items-center sm:gap-6' : 'gap-3'}`}>
        <div className={`flex min-w-0 flex-1 flex-col ${isList ? 'gap-1.5' : 'gap-3'}`}>
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={post.category} />
            <StatusBadge status={post.status} />
          </div>
          <h3 className="card-title text-base leading-snug text-slate-900">
            {/* Stretched link: whole card is clickable, action buttons stay independent */}
            <Link
              to={`/posts/${post.id}`}
              className="after:absolute after:inset-0 after:content-[''] group-hover:text-primary"
            >
              {post.title}
            </Link>
          </h3>
          <p className={`text-sm text-slate-600 ${isList ? 'line-clamp-1' : 'line-clamp-3'}`}>{post.content}</p>
        </div>

        <div
          className={`flex items-center justify-between gap-2 text-xs text-slate-500 ${isList ? 'sm:w-64 sm:justify-end' : 'mt-auto pt-1'}`}
        >
          <span className="truncate">
            {post.authorName} · {formatRelative(post.createdAt)}
          </span>
          <div className="relative z-10 flex items-center gap-1">
            <BookmarkButton postId={post.id} />
            <button
              onClick={() => requireLogin() && like.mutate(!post.likedByMe)}
              aria-pressed={post.likedByMe}
              title={post.likedByMe ? 'เลิกถูกใจ' : 'ถูกใจ'}
              className="btn btn-ghost btn-sm gap-1 rounded-full px-2 text-rose-500 hover:bg-rose-50"
              aria-label={post.likedByMe ? `เลิกถูกใจโพสต์ ${post.title}` : `ถูกใจโพสต์ ${post.title}`}
            >
              <HeartIcon className="size-4" fill={post.likedByMe ? 'currentColor' : 'none'} />
              <span className="tabular-nums">{post.likes}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
