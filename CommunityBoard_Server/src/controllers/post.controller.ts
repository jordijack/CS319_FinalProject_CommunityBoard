import type { Request, Response } from "express";
import { getValidated } from "../middleware/validate.js";
import {
  bulkDeleteQuerySchema,
  createPostSchema,
  idParamSchema,
  listPostsQuerySchema,
  updatePostSchema,
  updateStatusSchema,
} from "../schemas/post.schema.js";
import * as postService from "../services/post.service.js";
import type { PostDto } from "../services/post.service.js";
import type { ApiPaginated, ApiSuccess } from "../types/api.js";
import type { AuthUser } from "../types/auth.js";
import { HttpError } from "../utils/httpError.js";

// Controllers receive clean, typed input from `validate` and delegate to the service (Prisma) layer.
// Express 5 forwards rejected promises to the error handler automatically.

/** For routes behind `requireAuth`; throws 401 defensively if the middleware was forgotten. */
function currentUser(req: Request): AuthUser {
  if (!req.user) throw HttpError.unauthorized("Please log in to continue");
  return req.user;
}

export async function list(req: Request, res: Response<ApiPaginated<PostDto>>): Promise<void> {
  const query = getValidated(req, "query", listPostsQuerySchema);
  res.json(await postService.listPosts(query, req.user ?? null));
}

export async function stats(_req: Request, res: Response<ApiSuccess<postService.PostStats>>): Promise<void> {
  res.json({ data: await postService.getPostStats() });
}

export async function getById(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  res.json({ data: await postService.getPostById(id, req.user ?? null) });
}

export async function create(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const body = getValidated(req, "body", createPostSchema);
  const post = await postService.createPost(body, currentUser(req));
  res.status(201).location(`/api/posts/${post.id}`).json({ data: post });
}

export async function update(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  const body = getValidated(req, "body", updatePostSchema);
  res.json({ data: await postService.updatePost(id, body, currentUser(req)) });
}

export async function updateStatus(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  const { status } = getValidated(req, "body", updateStatusSchema);
  res.json({ data: await postService.updatePostStatus(id, status, currentUser(req)) });
}

export async function like(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  res.json({ data: await postService.setPostLike(id, currentUser(req), true) });
}

export async function unlike(req: Request, res: Response<ApiSuccess<PostDto>>): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  res.json({ data: await postService.setPostLike(id, currentUser(req), false) });
}

export async function remove(req: Request, res: Response): Promise<void> {
  const { id } = getValidated(req, "params", idParamSchema);
  await postService.deletePost(id);
  res.status(204).end();
}

/** DELETE /api/posts?ids=1,2,3 */
export async function removeMany(req: Request, res: Response<ApiSuccess<{ deleted: number }>>): Promise<void> {
  const { ids } = getValidated(req, "query", bulkDeleteQuerySchema);
  res.json({ data: { deleted: await postService.deletePosts(ids) } });
}
