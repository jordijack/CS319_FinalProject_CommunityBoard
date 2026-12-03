-- Log in with email instead of a username.
-- Existing accounts are kept (same id, password, posts, likes); their username becomes a demo email.

ALTER TABLE "users" RENAME COLUMN "username" TO "email";
ALTER TABLE "users" ALTER COLUMN "email" TYPE VARCHAR(254);
UPDATE "users" SET "email" = LOWER("email") || '@example.com' WHERE POSITION('@' IN "email") = 0;
ALTER INDEX "users_username_key" RENAME TO "users_email_key";
