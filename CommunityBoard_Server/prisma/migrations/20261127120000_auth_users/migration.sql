-- Real accounts replace the old name-based demo identity.

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'ADMIN');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "username" VARCHAR(30) NOT NULL,
    "display_name" VARCHAR(50) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- Posts: nullable owner (existing posts are linked to seeded accounts by `prisma db seed`)
ALTER TABLE "posts" ADD COLUMN "author_id" INTEGER;
CREATE INDEX "posts_author_id_idx" ON "posts"("author_id");
ALTER TABLE "posts" ADD CONSTRAINT "posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Likes made under the old free-text identity can't be mapped to accounts:
-- take them back out of the counters, then remove them (keeps counters consistent).
UPDATE "posts" p
SET "likes" = GREATEST(0, p."likes" - l.cnt)
FROM (SELECT "post_id", COUNT(*)::int AS cnt FROM "post_likes" GROUP BY "post_id") l
WHERE p."id" = l."post_id";
DELETE FROM "post_likes";

DROP INDEX "post_likes_post_id_user_name_key";
ALTER TABLE "post_likes" DROP COLUMN "user_name",
ADD COLUMN "user_id" INTEGER NOT NULL;
CREATE INDEX "post_likes_user_id_idx" ON "post_likes"("user_id");
CREATE UNIQUE INDEX "post_likes_post_id_user_id_key" ON "post_likes"("post_id", "user_id");
ALTER TABLE "post_likes" ADD CONSTRAINT "post_likes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
