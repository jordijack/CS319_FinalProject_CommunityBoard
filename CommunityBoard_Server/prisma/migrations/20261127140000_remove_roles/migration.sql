-- No more roles: every logged-in user can create, edit and delete any post.
-- Accounts, posts and likes are untouched; only the role column and its enum type are removed.
ALTER TABLE "users" DROP COLUMN "role";
DROP TYPE "UserRole";
