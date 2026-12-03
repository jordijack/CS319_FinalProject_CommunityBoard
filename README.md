# CommunityBoard — Modern Decoupled SPA

A community notice board built with a **Modern Decoupled SPA Architecture**:

```
React UI ──(TanStack Query cache)──HTTP/JSON──▶ Express REST API ──▶ Prisma Client ──TCP/SQL──▶ PostgreSQL
   ▲  Zustand = client state                     middleware → validate (Zod) → controller → service
   └── invalidateQueries() after every mutation → automatic refetch → re-render (zero refresh)
```

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router 8, **TanStack Query 5** (server state), **Zustand 5** (client state), **Tailwind CSS 4 + DaisyUI 5** |
| Backend | Express 5, TypeScript, **Zod 4** validation, Prisma 7 (`@prisma/adapter-pg`) |
| Database | PostgreSQL |

## Quick start

```powershell
# 1) Backend
cd CommunityBoard_Server
npm install                   # also generates the Prisma client (postinstall)
copy .env.example .env        # then fill DATABASE_URL / DIRECT_URL / JWT_SECRET
npx prisma migrate deploy     # applies all migrations
npx prisma db seed            # demo accounts + 42 sample posts (non-destructive, see below)
npm run dev                   # http://localhost:4000/api

# 2) Frontend (new terminal, from the project root)
cd CommunityBoard_Client
npm install
npm run dev                   # http://localhost:5173  (proxies /api → :4000)
```

- Generate a `JWT_SECRET` with: `node -p "crypto.randomBytes(48).toString('base64url')"`
- Never commit or share `.env`; it contains the database password.
- After editing `schema.prisma`, run `npx prisma generate` again.

### Seed data & demo accounts

`npx prisma db seed` is **non-destructive**: it creates the demo accounts if missing, inserts the 42 sample
posts only when the table is empty, and links every post to its author's account.
`npx prisma db seed -- --reset` deletes all posts/likes and recreates the sample posts.

| Email | Password | Notes |
|---|---|---|
| `admin@example.com` | `admin1234` | General demo account |
| `juristic@example.com`, `committee@example.com`, `mint@example.com`, `ken@example.com`, `fah@example.com`, … (18 accounts, one per sample author) | `password123` | Owner of the matching sample posts |

These are demo/test credentials only. You can also create your own account at `/register`.

## Pages

| Route | Purpose |
|---|---|
| `/` | Layout + home: stats overview and latest published posts |
| `/login`, `/register` | Log in / create an account (returns to the page you came from) |
| `/posts` | **Master page**: search, filter (status/category), sort, paginate, grid/list view |
| `/posts/:id` | **Dynamic detail page**: full post, like/unlike, bookmark, change status, edit, delete |
| `/bookmarks` | **Bookmarks** (login required): the user's saved posts. Post IDs are kept in Zustand + LocalStorage, separately for each account |
| `/admin` | **Management page** (any logged-in user): stats, table of all posts (cards on mobile), create/edit/status/delete, and **bulk delete** with checkboxes |
| `*` | 404 page |

## REST API

### Auth (`/api/auth`)

| Method | Path | Success | Errors |
|---|---|---|---|
| POST | `/api/auth/register` `{ email, displayName, password }` | **201** `{ data: { user, token } }` | 400, 409 (email already registered) |
| POST | `/api/auth/login` `{ email, password }` | 200 `{ data: { user, token } }` | 400, 401 |
| GET | `/api/auth/me` | 200 `{ data: user }` | 401 |

### Posts (`/api/posts`)

| Method | Path | Who | Success | Errors |
|---|---|---|---|---|
| GET | `/api/posts?search&status&category&sort&page&limit&ids` | anyone | 200 `{ data, meta }` | 400 |
| GET | `/api/posts/stats` | anyone | 200 | |
| GET | `/api/posts/:id` | anyone | 200 `{ data }` | 400, 404 |
| POST | `/api/posts` | logged in | **201** + `Location` | 400, 401 |
| PATCH | `/api/posts/:id` | logged in | 200 | 400, 401, 404 |
| PATCH | `/api/posts/:id/status` | logged in | 200 | 400, 401, 404 |
| DELETE | `/api/posts/:id` | logged in | **204** | 400, 401, 404 |
| DELETE | `/api/posts?ids=1,2,3` | logged in | 200 `{ data: { deleted } }` (1–50 ids, all in one statement) | 400, 401 |
| POST | `/api/posts/:id/like` | logged in | 200 (idempotent, one like per user) | 400, 401, 404 |
| DELETE | `/api/posts/:id/like` | logged in | 200 (idempotent unlike) | 400, 401, 404 |

Bookmarks have no API of their own: the client stores the post IDs and loads the posts with `GET /api/posts?ids=1,2,3` (up to 50 IDs per request).

All errors share one shape: `{ "error": { status, code, message, details?: [{ path, message }] } }`.
Malformed JSON gives 400, an unknown route gives 404, Prisma `P2025` gives 404, and anything unexpected gives 500.

### Authentication & security

- Passwords are hashed with Node's built-in **scrypt** (random salt per user, constant-time comparison). The hash is never returned by the API.
- Login returns a **JWT** (HS256, signed with `JWT_SECRET`, expires after `JWT_EXPIRES_IN`, default 7 days). The SPA sends it as `Authorization: Bearer <token>`.
- `attachUser` middleware verifies the token on every request; a tampered or expired token gets **401**.
- **No roles:** every logged-in user can create, edit, change the status of and delete any post. Guests can only read (writes return **401**). The author of a new post is always taken from the token, never from the request body.
- Wrong password and unregistered email return the same 401 message with similar timing, so the login form doesn't reveal which emails are registered.
- Emails are trimmed and lower-cased before saving and before login, so `Somchai@Mail.com` and `somchai@mail.com` are the same account. Passwords need at least 4 characters.

## How the requirements are met

- **Zero-refresh UI.** Every mutation in `src/hooks/usePosts.ts` updates the TanStack Query cache with `invalidateQueries` (and `setQueryData` where useful). Status changes and likes are **optimistic** and roll back if the server rejects them. Bookmarks change instantly because they are client state.
- **Single source of truth (dual state).**
  - `store/useUiStore.ts`, `store/useAuthStore.ts` and `store/useBookmarkStore.ts` (Zustand) hold only client state: filters, view mode, open modal, toasts, the **session token** and **bookmarked post IDs**. View mode, token and bookmarks are persisted to LocalStorage.
  - **Bookmarks:** Zustand stores only post IDs, keyed by user ID. `useBookmarkedPosts(ids)` loads the posts with TanStack Query, so no post data is duplicated. Open tabs stay in sync, and bookmarks of deleted posts are removed. Bookmarks stay in one browser and don't follow the account to other devices.
  - The logged-in user's profile is server state: `useCurrentUser()` fetches it from `GET /api/auth/me` with TanStack Query, so it isn't copied into Zustand.
  - Server data lives only in the TanStack Query cache and is never copied into Zustand. This includes posts, stats and the user profile. `likedByMe` comes with every post.
  - The filters are part of the query key, so changing a filter selects or fetches the right cache entry.
- **Loading and error feedback.** Each loading state has a skeleton (`components/ui/Skeleton.tsx`). `ErrorState` separates network failures from HTTP errors and has a Retry button. A global toast reports failed mutations. Forms show field errors from both client checks and the server's 400 `details`.
- **UI kit.** Tailwind CSS 4 with DaisyUI 5 components (`btn`, `badge`, `alert`, `modal`, `skeleton`, `input`/`select`/`textarea`, `join`, `toast`, `card`) and a custom `communityboard` theme in `src/index.css`.
- **Responsive layout.** Phones and tablets (below 1024px) get a hamburger menu. Phones also get bottom-sheet modals, and below 768px the admin table becomes cards. Grid columns go 1 → 2 → 3 with screen width.
- **Type safety.**
  - Strict TypeScript on both sides, with no `any` or `@ts-ignore`, and explicit return types on functions. In the client, ESLint enforces this (`no-explicit-any`, `ban-ts-comment`, `explicit-function-return-type`, `explicit-module-boundary-types`).
  - Backend input types are inferred from the Zod schemas (`z.output<...>`). DB types come from Prisma.
  - Frontend API response types are in `src/types`.

## Folder structure

```
CommunityBoard_Server/
  prisma/schema.prisma, migrations/, seed.ts
  src/
    app.ts, server.ts
    config/env.ts            # validated env vars (DB, JWT secret, CORS)
    lib/                     # prisma.ts (client + pg adapter), password.ts (scrypt), jwt.ts
    middleware/              # logger, auth (JWT -> req.user), validate (Zod), errorHandler
    routes/ controllers/ services/ schemas/   # auth and post
    types/ utils/

CommunityBoard_Client/src/
  api/          # http client (ApiError, Bearer token) + auth/posts endpoints
  hooks/        # TanStack Query hooks: useAuth, usePosts; useBookmarks (Zustand)
  store/        # Zustand stores (client state): auth token, UI, bookmarks
  components/   # layout/ (AppLayout, UserMenu), posts/, ui/
  pages/        # Home, Posts, PostDetail, Bookmarks, Admin, Login, Register, NotFound
  lib/          # queryClient, formatting, email validation
  types/ router.tsx main.tsx
```
