import { Router } from "express";
import * as posts from "../controllers/post.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  bulkDeleteQuerySchema,
  createPostSchema,
  idParamSchema,
  listPostsQuerySchema,
  updatePostSchema,
  updateStatusSchema,
} from "../schemas/post.schema.js";

export const postRouter = Router();

// ---- Read (public; `likedByMe` is filled in when a valid token is sent) ----
postRouter.get("/", validate({ query: listPostsQuerySchema }), posts.list);
postRouter.get("/stats", posts.stats);
postRouter.get("/:id", validate({ params: idParamSchema }), posts.getById);

// ---- Write: any logged-in user may create, edit, change status and delete any post (no roles) ----
postRouter.post("/", requireAuth, validate({ body: createPostSchema }), posts.create);
postRouter.patch("/:id", requireAuth, validate({ params: idParamSchema, body: updatePostSchema }), posts.update);
postRouter.patch(
  "/:id/status",
  requireAuth,
  validate({ params: idParamSchema, body: updateStatusSchema }),
  posts.updateStatus,
);
postRouter.delete("/", requireAuth, validate({ query: bulkDeleteQuerySchema }), posts.removeMany); // ?ids=1,2,3
postRouter.delete("/:id", requireAuth, validate({ params: idParamSchema }), posts.remove);

// Idempotent like/unlike: at most one like per user (unique DB constraint); repeats are harmless no-ops
postRouter.post("/:id/like", requireAuth, validate({ params: idParamSchema }), posts.like);
postRouter.delete("/:id/like", requireAuth, validate({ params: idParamSchema }), posts.unlike);
