-- Bookmarks now live in the browser (Zustand + LocalStorage), so this empty, unused table is removed.
-- Users, posts and likes are not affected.
-- DropForeignKey
ALTER TABLE "bookmarks" DROP CONSTRAINT "bookmarks_post_id_fkey";

-- DropForeignKey
ALTER TABLE "bookmarks" DROP CONSTRAINT "bookmarks_user_id_fkey";

-- DropTable
DROP TABLE "bookmarks";
