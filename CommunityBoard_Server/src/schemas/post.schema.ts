import { z } from "zod";
import { PostCategory, PostStatus } from "../../generated/prisma/enums.js";

export const postStatusSchema = z.enum(PostStatus);
export const postCategorySchema = z.enum(PostCategory);

export const idParamSchema = z.object({
  id: z.coerce.number().int("id must be an integer").positive("id must be positive"),
});

export const POST_SORTS = ["newest", "oldest", "popular", "title"] as const;

/** "3,7,12" -> [3, 7, 12] (used to load bookmarked posts and to bulk-delete). */
const idListSchema = z
  .string()
  .regex(/^\d+(,\d+)*$/, "ids must be a comma-separated list of integers")
  .transform((s) => s.split(",").map(Number))
  .pipe(z.array(z.number().int().positive()).max(50, "At most 50 ids per request"));

export const listPostsQuerySchema = z.object({
  ids: idListSchema.optional(),
  search: z.string().trim().max(100).optional(),
  status: postStatusSchema.optional(),
  category: postCategorySchema.optional(),
  sort: z.enum(POST_SORTS).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

/** `ids` is required here, so a request without it is a 400 and can never delete everything. */
export const bulkDeleteQuerySchema = z.object({
  ids: idListSchema,
});

const titleSchema = z
  .string()
  .trim()
  .min(3, "Title must be at least 3 characters")
  .max(120, "Title must be at most 120 characters");

const contentSchema = z
  .string()
  .trim()
  .min(10, "Content must be at least 10 characters")
  .max(5000, "Content must be at most 5000 characters");

// The author is taken from the logged-in user (JWT), never from the request body.
export const createPostSchema = z.object({
  title: titleSchema,
  content: contentSchema,
  category: postCategorySchema,
  status: postStatusSchema.default("DRAFT"),
});

export const updatePostSchema = z
  .object({
    title: titleSchema,
    content: contentSchema,
    category: postCategorySchema,
  })
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, { message: "At least one field must be provided" });

export const updateStatusSchema = z.object({
  status: postStatusSchema,
});

export type IdParams = z.output<typeof idParamSchema>;
export type ListPostsQuery = z.output<typeof listPostsQuerySchema>;
export type CreatePostInput = z.output<typeof createPostSchema>;
export type UpdatePostInput = z.output<typeof updatePostSchema>;
export type UpdateStatusInput = z.output<typeof updateStatusSchema>;
