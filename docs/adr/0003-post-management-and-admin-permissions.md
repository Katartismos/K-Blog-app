# ADR-0003: Post Management, Strict Admin Email Allowlist & Cloudinary Cleanup

## Status
Accepted

## Date
2026-12-24

## Context
Authors and site administrators needed a safe, cohesive workflow to edit existing posts, replace article hero images, and delete posts directly from `/blog/[slug]`. Previously:
1. `PostRepository` checked `user.role === "admin"`, which did not restrict admin access to the two designated site administrator email accounts.
2. `PostRepository.updatePost()` regenerated a post's URL slug whenever its `title` changed, risking broken shared links and bookmarks.
3. Replaced and deleted post images remained orphaned in Cloudinary.
4. No UI existed for editing posts, swapping hero images, or confirming post deletions.

## Decisions

### 1. Double-Confirmed Admin Permissions (`lib/auth/permissions.ts`)
- Centralize authorization in `lib/auth/permissions.ts` as the single server-side source of truth used by UI visibility checks (`/blog/[slug]`), route guards (`/blog/[slug]/edit`), and mutations (`PostRepository.updatePost`, `PostRepository.deletePost`).
- **Closed CWE-863 pre-registration bypass**: Admin privileges (`isAdminUser(user)`) require **all three** conditions simultaneously:
  1. `user.emailVerified === true` (e.g., via Google OAuth OIDC verification)
  2. `user.role === "admin"` (Better Auth DB role, locked from client writes via `input: false` and promoted manually in Postgres)
  3. `user.email` matches the server-side admin allowlist (`process.env.ADMIN_EMAILS`, defaulting to `amaraemenike15@gmail.com` and `kingkatartismos@gmail.com`, normalized to lowercase)
- `canManagePost(user, post)` returns `true` iff `isAdminUser(user)` OR (`Boolean(post.userId) && post.userId === user.id`), preserving author ownership for regular users. Orphaned posts (`userId: null`) can only be managed by verified, role-promoted, allowlisted admins.
- Admin emails remain strictly server-side; Server Components pass only a `canManage: boolean` flag to client islands.
- **Deferred**: Email/password signup verification (e.g., Resend) is deferred until a custom sending domain is configured.

### 2. Dedicated Edit Route & In-Place Hero Image Replacement
- **Edit Post**: Dedicated server-guarded route at `/blog/[slug]/edit` (`app/blog/[slug]/edit/page.tsx` + `components/EditPostForm.tsx` + `loading.tsx`) reusing `TiptapEditor` with `initialContent`, plus optional cover image replacement. Unauthorized visitors are redirected to `/blog/[slug]`.
- **Edit Image**: `components/PostHeroImage.tsx` renders an **Edit Image** button at the bottom-right of the hero image on `/blog/[slug]`, offering file selection (PNG/JPG/WebP/SVG, ≤ 10 MB), live local preview with **Save Image** / **Cancel** controls, upload progress, and direct Cloudinary upload via `getCloudinaryUploadSignature`.
- **Delete Post**: `components/PostManageActions.tsx` places **Edit Post** and **Delete Post** side-by-side at the bottom-right of the article. Deletion requires confirmation in an accessible modal (`role="dialog"`, `aria-modal="true"`, Escape & backdrop dismissal), then redirects to `/`.

### 3. Stable Slugs on Title Edits
- `PostRepository.updatePost()` keeps the existing `slug` stable when only `title` changes. Slugs are regenerated only if `input.slug` is explicitly provided and differs from the existing slug.

### 4. Best-Effort Cloudinary Asset Cleanup (`lib/cloudinary-server.ts`)
- `extractCloudinaryPublicId()` strictly validates `https://res.cloudinary.com/<CLOUDINARY_CLOUD_NAME>/image/upload/...` URLs before extracting the `public_id`.
- `deleteCloudinaryImage()` runs **after** the database update (when `imageUrl` changes) or database delete succeeds. Errors are logged and never block or roll back the mutation.

## Consequences

### Positive
- Admin privileges cannot be granted accidentally via database `role` changes and admin email addresses are never exposed to the client bundle.
- Editing a post title preserves all existing shared URLs and SEO links.
- Cloudinary storage stays clean without risking failed DB operations if Cloudinary cleanup encounters a transient error.
- Reuses existing `createSafeAction`, `PostRepository`, `TiptapEditor`, and direct browser upload architecture.

### Negative / Trade-offs
- Best-effort deletion means a transient Cloudinary failure can leave an occasional orphaned asset that would require manual cleanup if the error log is ignored.
