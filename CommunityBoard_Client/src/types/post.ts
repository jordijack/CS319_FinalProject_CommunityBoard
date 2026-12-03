// Mirrors the Prisma schema / Express API contract (CommunityBoard_Backend).

export const POST_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const
export type PostStatus = (typeof POST_STATUSES)[number]

export const POST_CATEGORIES = ['ANNOUNCEMENT', 'EVENT', 'QUESTION', 'MARKETPLACE', 'LOST_AND_FOUND'] as const
export type PostCategory = (typeof POST_CATEGORIES)[number]

export const POST_SORTS = ['newest', 'oldest', 'popular', 'title'] as const
export type PostSort = (typeof POST_SORTS)[number]

export interface Post {
  id: number
  title: string
  content: string
  /** Author's display name at the time of posting */
  authorName: string
  /** Owner account id (null if the account was deleted) */
  authorId: number | null
  category: PostCategory
  status: PostStatus
  likes: number
  /** Whether the logged-in user has already liked this post (false when logged out). */
  likedByMe: boolean
  /** ISO-8601 string (Date is serialised by JSON) */
  createdAt: string
  updatedAt: string
}

export interface PostStats {
  total: number
  byStatus: Record<PostStatus, number>
  byCategory: Record<PostCategory, number>
}

/** Query-string filters for GET /api/posts. Empty string = "no filter". */
export interface PostFilters {
  search: string
  status: PostStatus | ''
  category: PostCategory | ''
  sort: PostSort
  page: number
  limit: number
}

export interface CreatePostPayload {
  title: string
  content: string
  category: PostCategory
  status: PostStatus
}

export type UpdatePostPayload = Partial<Pick<Post, 'title' | 'content' | 'category'>>
