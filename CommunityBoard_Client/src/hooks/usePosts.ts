import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { postsApi } from '../api/posts.api'
import { STATUS_LABEL } from '../lib/format'
import { useBookmarkStore } from '../store/useBookmarkStore'
import { toast } from '../store/useUiStore'
import type { ApiPaginated } from '../types/api'
import type { CreatePostPayload, Post, PostFilters, PostStats, PostStatus, UpdatePostPayload } from '../types/post'

/** Query-key factory: every key starts with ['posts'] so one invalidate refreshes everything. */
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (filters: PostFilters) => [...postKeys.lists(), filters] as const,
  /** Specific posts, e.g. bookmarks (under lists() so optimistic patches/invalidation cover them). */
  byIds: (ids: number[]) => [...postKeys.lists(), 'ids', ids] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (id: number) => [...postKeys.details(), id] as const,
  stats: () => [...postKeys.all, 'stats'] as const,
}

// ---------------------------------------------------------------- Queries (R1 -> R7)

export function usePostsList(filters: PostFilters): UseQueryResult<ApiPaginated<Post>> {
  return useQuery({
    queryKey: postKeys.list(filters),
    queryFn: ({ signal }) => postsApi.list(filters, signal),
    // Keep showing the previous page while the next one loads (no flashing skeleton on paginate).
    placeholderData: keepPreviousData,
  })
}

/**
 * Loads the bookmarked posts. Which IDs are bookmarked is CLIENT state (Zustand);
 * the posts themselves are SERVER state and live only here, in TanStack Query.
 */
export function useBookmarkedPosts(ids: number[]): UseQueryResult<ApiPaginated<Post>> {
  return useQuery({
    queryKey: postKeys.byIds(ids),
    queryFn: ({ signal }) => postsApi.byIds(ids, signal),
    enabled: ids.length > 0,
    // Removing one bookmark changes `ids`; keep the other cards on screen while the new list loads.
    placeholderData: keepPreviousData,
  })
}

export function usePost(id: number): UseQueryResult<Post> {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: ({ signal }) => postsApi.get(id, signal),
    enabled: Number.isInteger(id) && id > 0,
    // Seed the detail view from any list already in cache -> instant navigation,
    // but mark it stale (updatedAt 0) so fresh data is still fetched in the background.
    initialData: () => findPostInLists(queryClient, id),
    initialDataUpdatedAt: 0,
  })
}

export function usePostStats(): UseQueryResult<PostStats> {
  return useQuery({
    queryKey: postKeys.stats(),
    queryFn: ({ signal }) => postsApi.stats(signal),
  })
}

// ---------------------------------------------------------------- Cache helpers

function findPostInLists(queryClient: QueryClient, id: number): Post | undefined {
  for (const [, page] of queryClient.getQueriesData<ApiPaginated<Post>>({ queryKey: postKeys.lists() })) {
    const hit = page?.data.find((p) => p.id === id)
    if (hit) return hit
  }
  return undefined
}

type Snapshot = {
  lists: [readonly unknown[], ApiPaginated<Post> | undefined][]
  detail: Post | undefined
}

/** Optimistically patch a post everywhere it is cached; returns a snapshot for rollback. */
async function patchPostEverywhere(queryClient: QueryClient, id: number, patch: (p: Post) => Post): Promise<Snapshot> {
  await queryClient.cancelQueries({ queryKey: postKeys.all })
  const snapshot: Snapshot = {
    lists: queryClient.getQueriesData<ApiPaginated<Post>>({ queryKey: postKeys.lists() }),
    detail: queryClient.getQueryData<Post>(postKeys.detail(id)),
  }
  queryClient.setQueriesData<ApiPaginated<Post>>({ queryKey: postKeys.lists() }, (old) =>
    old ? { ...old, data: old.data.map((p) => (p.id === id ? patch(p) : p)) } : old,
  )
  queryClient.setQueryData<Post>(postKeys.detail(id), (old) => (old ? patch(old) : old))
  return snapshot
}

function restoreSnapshot(queryClient: QueryClient, id: number, snapshot: Snapshot | undefined): void {
  if (!snapshot) return
  for (const [key, data] of snapshot.lists) queryClient.setQueryData(key, data)
  queryClient.setQueryData(postKeys.detail(id), snapshot.detail)
}

// ---------------------------------------------------------------- Mutations (W1 -> W7)

export function useCreatePost(): UseMutationResult<Post, Error, CreatePostPayload> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePostPayload) => postsApi.create(payload),
    onSuccess: (post) => {
      queryClient.setQueryData(postKeys.detail(post.id), post)
      // W7: invalidate -> every mounted list/stats query refetches (R1) -> UI re-renders without reload
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: postKeys.stats() })
      toast.success(`สร้างโพสต์ “${post.title}” แล้ว`)
    },
  })
}

type UpdateVars = { id: number; payload: UpdatePostPayload }

export function useUpdatePost(): UseMutationResult<Post, Error, UpdateVars> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: UpdateVars) => postsApi.update(id, payload),
    onSuccess: (post) => {
      queryClient.setQueryData(postKeys.detail(post.id), post)
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: postKeys.stats() })
      toast.success('บันทึกการแก้ไขแล้ว')
    },
  })
}

type StatusVars = { id: number; status: PostStatus }

export function useUpdatePostStatus(): UseMutationResult<Post, Error, StatusVars, Snapshot> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: StatusVars) => postsApi.updateStatus(id, status),
    // Optimistic update: UI changes instantly, rolls back if the server rejects it.
    onMutate: ({ id, status }) => patchPostEverywhere(queryClient, id, (p) => ({ ...p, status })),
    onError: (_err, { id }, snapshot) => restoreSnapshot(queryClient, id, snapshot),
    onSuccess: (post) => toast.success(`เปลี่ยนสถานะเป็น “${STATUS_LABEL[post.status]}” แล้ว`),
    onSettled: () => queryClient.invalidateQueries({ queryKey: postKeys.all }),
  })
}

/**
 * Like / unlike toggle for one post: POST or DELETE /api/posts/:id/like.
 * - Optimistic: the heart flips and the count changes instantly (no waiting, button never disabled).
 * - `scope` queues rapid clicks on the same post so requests reach the server in click order.
 * - Server data is only written back after the LAST queued click, so the UI doesn't flicker.
 */
export function useToggleLike(postId: number): UseMutationResult<Post, Error, boolean, Snapshot> {
  const queryClient = useQueryClient()
  const mutationKey = [...postKeys.all, 'like', postId] as const
  const isLastPending = (): boolean => queryClient.isMutating({ mutationKey }) <= 1

  return useMutation({
    mutationKey,
    scope: { id: `like-${postId}` },
    // `wantLiked` is the state the user wants. The API is idempotent, so even if our cached view is
    // stale (e.g. after switching user) the server just applies the desired state and returns the truth.
    mutationFn: (wantLiked: boolean) => (wantLiked ? postsApi.like(postId) : postsApi.unlike(postId)),
    onMutate: (wantLiked) =>
      patchPostEverywhere(queryClient, postId, (p) =>
        p.likedByMe === wantLiked
          ? p
          : { ...p, likedByMe: wantLiked, likes: Math.max(0, p.likes + (wantLiked ? 1 : -1)) },
      ),
    onError: (_err, _wantLiked, snapshot) => {
      restoreSnapshot(queryClient, postId, snapshot)
      void queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) })
    },
    onSuccess: (post) => {
      if (isLastPending()) queryClient.setQueryData(postKeys.detail(post.id), post)
    },
    onSettled: () => {
      if (isLastPending()) void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
    },
  })
}

export function useDeletePost(): UseMutationResult<void, Error, number> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => postsApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: postKeys.detail(id) })
      useBookmarkStore.getState().removeEverywhere([id])
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: postKeys.stats() })
      toast.success('ลบโพสต์แล้ว')
    },
  })
}

/** Bulk delete (management page): DELETE /api/posts?ids=1,2,3 */
export function useDeletePosts(): UseMutationResult<{ deleted: number }, Error, number[]> {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (ids: number[]) => postsApi.removeMany(ids),
    onSuccess: ({ deleted }, ids) => {
      for (const id of ids) queryClient.removeQueries({ queryKey: postKeys.detail(id) })
      useBookmarkStore.getState().removeEverywhere(ids)
      void queryClient.invalidateQueries({ queryKey: postKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: postKeys.stats() })
      toast.success(`ลบแล้ว ${deleted} โพสต์`)
    },
  })
}
