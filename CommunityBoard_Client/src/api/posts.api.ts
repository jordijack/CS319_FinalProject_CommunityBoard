import type { ApiPaginated, ApiSuccess } from '../types/api'
import type { CreatePostPayload, Post, PostFilters, PostStats, PostStatus, UpdatePostPayload } from '../types/post'
import { http } from './http'

function toQueryString(filters: PostFilters): string {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('search', filters.search.trim())
  if (filters.status) params.set('status', filters.status)
  if (filters.category) params.set('category', filters.category)
  params.set('sort', filters.sort)
  params.set('page', String(filters.page))
  params.set('limit', String(filters.limit))
  return params.toString()
}

const unwrap = <T>(res: ApiSuccess<T>): T => res.data

export const postsApi = {
  list: (filters: PostFilters, signal?: AbortSignal): Promise<ApiPaginated<Post>> =>
    http<ApiPaginated<Post>>(`/posts?${toQueryString(filters)}`, { signal }),

  /** Fetches specific posts (at most 50 ids per request). */
  byIds: (ids: number[], signal?: AbortSignal): Promise<ApiPaginated<Post>> =>
    http<ApiPaginated<Post>>(`/posts?ids=${ids.join(',')}&limit=${ids.length}`, { signal }),

  stats: (signal?: AbortSignal): Promise<PostStats> =>
    http<ApiSuccess<PostStats>>('/posts/stats', { signal }).then(unwrap),

  get: (id: number, signal?: AbortSignal): Promise<Post> =>
    http<ApiSuccess<Post>>(`/posts/${id}`, { signal }).then(unwrap),

  create: (payload: CreatePostPayload): Promise<Post> =>
    http<ApiSuccess<Post>>('/posts', { method: 'POST', body: payload }).then(unwrap),

  update: (id: number, payload: UpdatePostPayload): Promise<Post> =>
    http<ApiSuccess<Post>>(`/posts/${id}`, { method: 'PATCH', body: payload }).then(unwrap),

  updateStatus: (id: number, status: PostStatus): Promise<Post> =>
    http<ApiSuccess<Post>>(`/posts/${id}/status`, { method: 'PATCH', body: { status } }).then(unwrap),

  like: (id: number): Promise<Post> =>
    http<ApiSuccess<Post>>(`/posts/${id}/like`, { method: 'POST' }).then(unwrap),

  unlike: (id: number): Promise<Post> =>
    http<ApiSuccess<Post>>(`/posts/${id}/like`, { method: 'DELETE' }).then(unwrap),

  remove: (id: number): Promise<void> => http<void>(`/posts/${id}`, { method: 'DELETE' }),

  /** Deletes several posts in one request; resolves with how many were actually deleted. */
  removeMany: (ids: number[]): Promise<{ deleted: number }> =>
    http<ApiSuccess<{ deleted: number }>>(`/posts?ids=${ids.join(',')}`, { method: 'DELETE' }).then(unwrap),
}
