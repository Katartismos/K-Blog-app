/**
 * Shared Skeleton Shell Primitives
 *
 * Lightweight Server Component placeholders matching the exact dimensions
 * and spacing of the real Header, Featured carousel, Category tabs, and
 * Sidebar so streaming React 19 Suspense transitions occur with zero layout shift.
 */

export function HeaderSkeleton({
  activeNav = "home",
}: {
  activeNav?: "home" | "archives";
}) {
  const homeClass =
    activeNav === "home"
      ? "w-16 h-7 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer"
      : "w-16 h-7 rounded-full bg-stone-100 dark:bg-slate-850 animate-shimmer";
  const archivesClass =
    activeNav === "archives"
      ? "w-20 h-7 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer"
      : "w-20 h-7 rounded-full bg-stone-100 dark:bg-slate-850 animate-shimmer";

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-stone-200/80 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 py-3">
          {/* Brand Logo Skeleton */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-200 dark:bg-slate-800 animate-shimmer" />
            <div className="flex flex-col gap-1.5">
              <div className="w-20 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
              <div className="w-12 h-2.5 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            </div>
          </div>

          {/* Nav & Search Skeleton */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className={homeClass} />
              <div className={archivesClass} />
            </div>
            <div className="w-56 h-8 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer" />
          </div>

          {/* Action Buttons Skeleton */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer" />
            <div className="w-9 h-9 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer" />
          </div>
        </div>
      </div>
    </header>
  );
}

export function FeaturedSectionSkeleton() {
  return (
    <section
      role="status"
      aria-busy="true"
      aria-label="Loading featured articles"
      className="mb-16"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="relative h-90 w-full rounded-2xl overflow-hidden bg-stone-200 dark:bg-slate-800 shadow-xl animate-shimmer"
          >
            <div className="absolute inset-0 bg-linear-to-t from-stone-900/50 dark:from-slate-950/80 via-transparent to-transparent p-6 flex flex-col justify-end">
              <div className="w-20 h-5 rounded-full bg-white/40 dark:bg-slate-700/80 mb-2" />
              <div className="space-y-2 mb-2">
                <div className="w-5/6 h-5 rounded bg-white/50 dark:bg-slate-700/90" />
                <div className="w-2/3 h-5 rounded bg-white/40 dark:bg-slate-700/80" />
              </div>
              <div className="space-y-1.5">
                <div className="w-full h-3.5 rounded bg-white/30 dark:bg-slate-700/60" />
                <div className="w-3/4 h-3.5 rounded bg-white/30 dark:bg-slate-700/60" />
              </div>
              <div className="mt-4 w-32 h-9 rounded-full bg-white/60 dark:bg-slate-700/80" />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div className="space-y-2">
          <div className="w-64 h-6 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-44 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
        </div>
      </div>
    </section>
  );
}

export function CategoryTabsSkeleton({
  variant = "pill",
}: {
  variant?: "pill" | "tag-cloud";
}) {
  if (variant === "tag-cloud") {
    return (
      <div
        aria-hidden="true"
        className="flex flex-wrap gap-2"
      >
        {[48, 72, 64, 78, 58, 70].map((w, i) => (
          <div
            key={i}
            style={{ width: `${w}px` }}
            className="h-6 rounded-full bg-stone-100 dark:bg-slate-850 animate-shimmer"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none"
    >
      {[60, 80, 70, 75, 90].map((w, idx) => (
        <div
          key={idx}
          style={{ width: `${w}px` }}
          className="h-7 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer shrink-0"
        />
      ))}
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading sidebar"
      className="space-y-8 p-4 md:p-0"
    >
      {/* Explore Topics Box */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="w-32 h-5 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
        <div className="space-y-3 pt-2 border-t border-stone-100 dark:border-slate-800">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex justify-between items-center">
              <div className="w-24 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-6 h-4 bg-stone-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Categories Tag Cloud Box */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200/60 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="w-28 h-5 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
        <div className="pt-2 border-t border-stone-100 dark:border-slate-800">
          <CategoryTabsSkeleton variant="tag-cloud" />
        </div>
      </div>

      {/* Newsletter Box Skeleton */}
      <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/30 p-6 rounded-2xl shadow-sm space-y-3">
        <div className="w-40 h-5 bg-amber-200/70 dark:bg-amber-800/40 rounded animate-shimmer" />
        <div className="w-56 h-3.5 bg-amber-100/80 dark:bg-amber-900/30 rounded animate-shimmer" />
        <div className="w-full h-11 bg-white dark:bg-slate-900 rounded-xl mt-3 border border-stone-200 dark:border-slate-800" />
        <div className="w-full h-11 bg-amber-700/40 dark:bg-amber-600/40 rounded-xl animate-shimmer" />
      </div>
    </div>
  );
}
