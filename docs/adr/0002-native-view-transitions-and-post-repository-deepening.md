# ADR-0002: View Transitions, Post Repository Deepening, Streaming Suspense & Live Search

## Status
Accepted (Updated 2026-12-24 to reflect implemented code on `feat/ui-redesign`)

## Date
2026-10-26

## Context
During architectural and UI review on branch `feat/ui-redesign`, several friction points were identified:
1. **Shallow and Leaky Mutation File**: `app/actions/post.ts` spanned 419 lines, combining raw Drizzle database operations, HTML sanitization, slug generation/collision deduplication, Cloudinary signing, and Zod schemas directly inside server action callers. This created tight coupling and high friction for automated testing.
2. **Artificial Navigation Blackout**: `WhiteScreenTransition.tsx` utilized a GSAP overlay that set opacity to 1 with an artificial 200ms delay to hide FOUC. This created a jarring full-screen white/dark flash on every route navigation.
3. **Monolithic Client Hydration**: The home page wrapped all content (including static featured cards, sidebar, footer) inside `HomeClient.tsx` with in-memory array filtering, preventing streaming RSC and deep-linkable URLs.
4. **Scope Constraint**: Katartismos design system is explicitly excluded from this iteration as it remains unfinished. The existing core warm earthen aesthetic (amber/stone/slate, Archivo typography) must be preserved.

## Decisions

### 1. Deepen Post Repository Module (`lib/posts/repository.ts`)
- Move core domain logic (HTML sanitization via `sanitize-html`, slug derivation and suffix collision handling, Drizzle database writes/queries, ownership/admin guards, and Cloudinary signature generation) behind a deep `PostRepository` class exported as `postRepository`.
- Server actions in `app/actions/post.ts` act strictly as thin, typed adapters wrapping `postRepository` via `createSafeAction`.
- The implemented repository interface exposes:
  - `findByIdentifier(idOrSlug)`
  - `generateUploadSignature(folder = "blog-posts")`
  - `createPost(input, user)`
  - `updatePost(idOrSlug, input, user)`
  - `deletePost(idOrSlug, user)`
  where `user` is `UserContext` (`{ id, role }`).

### 2. View Transitions Preparation
- Removed `WhiteScreenTransition.tsx` and its artificial 200ms route delay.
- Prepared shared-element continuity and CSS definitions:
  - Article cards apply `style={{ viewTransitionName: \`post-image-${slug}\` }}` (matching the hero image on `/blog/[slug]`).
  - When `/?category=...` is active on `/`, `FilteredArticleSection` passes `disableViewTransitionSlugs` to `ArticleGrid` / `LatestArticleCard` so any post appearing in both the top 3 featured row and the filtered grid emits only one unique `viewTransitionName` in the DOM.
  - Crossfade and shared-element rules live in `app/globals.css` (`::view-transition-*`) with `prefers-reduced-motion` support.
- **Status note**: Enabling React 19 `<ViewTransition>` / `experimental.viewTransition` in `next.config.ts` is **deferred** to a future pass; current navigations use standard App Router transitions while preserving clean transition hooks.

### 3. Independent React 19 `<Suspense>` Streaming, Matched Skeletons & URL Filtering
- Pushed `'use client'` down from the monolithic `HomeClient.tsx` to isolated interactive islands (`CategoryTabs.tsx`, `FeaturedArticle.tsx`, `Sidebar.tsx`, `Header.tsx`).
- Parallelized request-level guards (`cookies()`, `auth()`, `searchParams`) in `app/page.tsx` with **zero top-level database awaits**, streaming four independent `<Suspense>` boundaries backed by `React.cache()` deduplication:
  - `FeaturedSection` → `FeaturedSectionSkeleton` (full-bleed `h-90 rounded-2xl` overlay card geometry)
  - `CategoryTabsSection` → `CategoryTabsSkeleton` (`variant="pill"`)
  - `FilteredArticleSection` (`key={`${activeCategory}-${activeQuery}`}`) → `ArticleSkeleton` (2x2 asymmetric grid, shimmer only)
  - `SidebarSection` → `SidebarSkeleton` (with `CategoryTabsSkeleton` `variant="tag-cloud"` fallback)
- Extracted shared skeleton primitives into `components/SkeletonShell.tsx` (`HeaderSkeleton`, `FeaturedSectionSkeleton`, `CategoryTabsSkeleton`, `SidebarSkeleton`) reused by `app/loading.tsx`, `app/others/loading.tsx`, and `app/blog/[slug]/loading.tsx`.
- Added `--color-slate-850: #161f32;` to `@theme inline` in `app/globals.css`, `will-change: transform` on `.animate-shimmer::after`, and full `prefers-reduced-motion` overrides for CSS entrance/shimmer animations.
- URL-driven filtering works via `/?category=...` (top `CategoryTabs` pills and `Sidebar` `CATEGORIES` tag cloud). **Deferred note**: `Sidebar`'s `EXPLORE TOPICS` list rows retain an unwired optional `onSelectTag` prop and will be connected to `/?category=...` in a later change.
- Removed the conflicting GSAP animation in `components/OthersClient.tsx` so archive cards animate once via pure CSS `.animate-entrance` with capped stagger delays, eager `priority` on the first 3 cards, and accessible `<button aria-pressed>` filter pills.

### 4. Instant Live Search Subsystem
- Added `app/api/search/route.ts` (`GET /api/search?q=...`) backed by `searchPosts(query, 6)` in `lib/dal/posts.ts`.
- Upgraded `components/Header.tsx` with debounced live search dropdown, keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Esc`), global `Cmd/Ctrl+K` shortcut, and `AbortController` request cancellation to prevent stale responses from overwriting newer input.
- Added `/?q=...` search banner and filtered results handling in `app/page.tsx`.

### 5. DAL Aggregation & Payload Slimming
- Replaced in-memory post scanning in `getCategoryCounts()` with a direct Drizzle SQL aggregate query (`GROUP BY category`).
- Excluded full article HTML (`columns: { content: false }`) from list/search queries (`getPosts`, `searchPosts`) and added an optional `limit` parameter (used by `/welcome` with `limit = 1` and filtered home `FeaturedSection` with `limit = 3`), keeping `post.content` out of RSC list payloads.
- Simplified `searchPosts()` to delegate directly to `getPosts(undefined, trimmed, limit)`.

## Consequences

### Positive
- **High Locality**: Changes to post business rules, sanitization, or slug invariants occur in `lib/posts/repository.ts` without touching action routes or UI forms.
- **Zero-Lag Streaming**: Home shell paints immediately after auth checks; sections stream independently with geometry-matched, dark-mode-correct skeletons.
- **Lean Payloads**: Full article HTML is fetched only on `/blog/[slug]`; list and search queries omit `content`.
- **Preserved Aesthetic**: Retains the warm earthen amber/stone/slate identity and existing UI polish.

### Negative / Trade-offs
- Full animated card-to-hero View Transitions remain inactive until `<ViewTransition>` / `experimental.viewTransition` is enabled in a future iteration.
- `Sidebar` `EXPLORE TOPICS` rows are not yet wired to URL category filtering.
