import type { Post, Prisma } from "../../generated/prisma/client.js";
import type { PostCategory, PostStatus } from "../../generated/prisma/enums.js";
import { prisma } from "../lib/prisma.js";
import type { CreatePostInput, ListPostsQuery, UpdatePostInput } from "../schemas/post.schema.js";
import type { ApiPaginated } from "../types/api.js";
import type { AuthUser } from "../types/auth.js";

/** Post as returned by the API: includes whether the current viewer liked it. */
export type PostDto = Post & { likedByMe: boolean };

type ViewerInclude = {
  reactions: { where: { userId: number }; select: { id: true }; take: number };
};

/** Loads at most one like row of the viewer (id 0 never matches = anonymous). */
const viewerInclude = (viewer: AuthUser | null): ViewerInclude =>
  ({
    reactions: { where: { userId: viewer?.id ?? 0 }, select: { id: true }, take: 1 },
  }) satisfies Prisma.PostInclude;

type PostWithViewer = Post & { reactions: { id: number }[] };

function toDto({ reactions, ...post }: PostWithViewer): PostDto {
  return { ...post, likedByMe: reactions.length > 0 };
}

const ORDER_BY: Record<ListPostsQuery["sort"], Prisma.PostOrderByWithRelationInput[]> = {
  newest: [{ createdAt: "desc" }, { id: "desc" }],
  oldest: [{ createdAt: "asc" }, { id: "asc" }],
  popular: [{ likes: "desc" }, { id: "desc" }],
  title: [{ title: "asc" }, { id: "asc" }],
};

export async function listPosts(query: ListPostsQuery, viewer: AuthUser | null): Promise<ApiPaginated<PostDto>> {
  const { ids, search, status, category, sort, page, limit } = query;

  const where: Prisma.PostWhereInput = {
    ...(ids ? { id: { in: ids } } : {}),
    ...(status ? { status } : {}),
    ...(category ? { category } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { content: { contains: search, mode: "insensitive" } },
            { authorName: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [rows, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: ORDER_BY[sort],
      skip: (page - 1) * limit,
      take: limit,
      include: viewerInclude(viewer),
    }),
    prisma.post.count({ where }),
  ]);

  return {
    data: rows.map(toDto),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

/** Throws Prisma P2025 (mapped to 404) when the post does not exist. */
export async function getPostById(id: number, viewer: AuthUser | null): Promise<PostDto> {
  return toDto(await prisma.post.findUniqueOrThrow({ where: { id }, include: viewerInclude(viewer) }));
}

/** The author is always the logged-in user (never taken from the request body). */
export async function createPost(input: CreatePostInput, author: AuthUser): Promise<PostDto> {
  const post = await prisma.post.create({
    data: { ...input, authorId: author.id, authorName: author.displayName },
  });
  return { ...post, likedByMe: false };
}

export async function updatePost(id: number, input: UpdatePostInput, user: AuthUser): Promise<PostDto> {
  return toDto(await prisma.post.update({ where: { id }, data: input, include: viewerInclude(user) }));
}

export async function updatePostStatus(id: number, status: PostStatus, user: AuthUser): Promise<PostDto> {
  return toDto(await prisma.post.update({ where: { id }, data: { status }, include: viewerInclude(user) }));
}

/**
 * Set the viewer's like on a post to `liked` (true = like, false = unlike). IDEMPOTENT:
 * liking an already-liked post or unliking a not-liked post is a no-op that still returns 200
 * with the real state, so a client with a stale view can never get an error, only the truth.
 *
 * Counter safety: the like row is inserted with ON CONFLICT DO NOTHING / deleted with deleteMany,
 * and the counter only changes when a row was actually inserted/deleted (count === 1).
 * The unique (post_id, user_id) constraint guarantees at most one like per user, even under races.
 */
export async function setPostLike(id: number, user: AuthUser, liked: boolean): Promise<PostDto> {
  return prisma.$transaction(async (tx) => {
    await tx.post.findUniqueOrThrow({ where: { id }, select: { id: true } }); // 404 if missing

    if (liked) {
      const { count } = await tx.postLike.createMany({ data: [{ postId: id, userId: user.id }], skipDuplicates: true });
      if (count > 0) await tx.post.update({ where: { id }, data: { likes: { increment: 1 } } });
    } else {
      const { count } = await tx.postLike.deleteMany({ where: { postId: id, userId: user.id } });
      if (count > 0) await tx.post.update({ where: { id }, data: { likes: { decrement: 1 } } });
    }

    return toDto(await tx.post.findUniqueOrThrow({ where: { id }, include: viewerInclude(user) }));
  });
}

export async function deletePost(id: number): Promise<void> {
  await prisma.post.delete({ where: { id } });
}

/**
 * Deletes several posts in one SQL statement (all or nothing); their likes cascade.
 * Ids that no longer exist are skipped. Returns how many posts were actually deleted.
 */
export async function deletePosts(ids: number[]): Promise<number> {
  const { count } = await prisma.post.deleteMany({ where: { id: { in: ids } } });
  return count;
}

export interface PostStats {
  total: number;
  byStatus: Record<PostStatus, number>;
  byCategory: Record<PostCategory, number>;
}

export async function getPostStats(): Promise<PostStats> {
  const [byStatusRows, byCategoryRows] = await Promise.all([
    prisma.post.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.post.groupBy({ by: ["category"], _count: { _all: true } }),
  ]);

  const byStatus: Record<PostStatus, number> = { DRAFT: 0, PUBLISHED: 0, ARCHIVED: 0 };
  for (const row of byStatusRows) byStatus[row.status] = row._count._all;

  const byCategory: Record<PostCategory, number> = {
    ANNOUNCEMENT: 0,
    EVENT: 0,
    QUESTION: 0,
    MARKETPLACE: 0,
    LOST_AND_FOUND: 0,
  };
  for (const row of byCategoryRows) byCategory[row.category] = row._count._all;

  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  return { total, byStatus, byCategory };
}
