/**
 * Others / Archives Page Loading Skeleton
 *
 * Mirrors the exact layout of OthersClient (sticky header, page title/subtitle,
 * filter pill strip, and 3-column grid of vertical article cards) so navigation
 * to /others transitions with zero layout shift.
 */

import { HeaderSkeleton } from "@/components/SkeletonShell";

export default function OthersLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading older posts"
      className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 antialiased transition-colors duration-300"
    >
      <HeaderSkeleton activeNav="archives" />

      <main className="grow max-w-[90%] mx-auto px-4 sm:px-2 lg:px-20 py-10">
        <section className="mb-16">
          {/* Header Section Skeleton: Title & Tag Cloud */}
          <div className="mb-12 border-b border-gray-200 dark:border-slate-850 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="w-56 h-9 bg-stone-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
              <div className="w-64 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
            </div>

            <div className="flex flex-wrap gap-2">
              {[44, 78, 66, 56, 54, 62, 60].map((w, idx) => (
                <div
                  key={idx}
                  style={{ width: `${w}px` }}
                  className="h-6 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer"
                />
              ))}
            </div>
          </div>

          {/* 3-Column Card Grid Skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="w-full bg-white dark:bg-slate-900 rounded-xl shadow-md dark:shadow-slate-950/20 overflow-hidden"
              >
                <div className="w-full h-48 bg-stone-200 dark:bg-slate-800 animate-shimmer" />
                <div className="p-5 space-y-3">
                  <div className="w-20 h-5 bg-stone-200 dark:bg-slate-800 rounded-md animate-shimmer" />
                  <div className="w-11/12 h-6 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
                  <div className="w-full h-3.5 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
                  <div className="w-3/4 h-3.5 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
                  <div className="flex justify-between items-center pt-3 border-t border-gray-100 dark:border-slate-800/60">
                    <div className="w-32 h-3 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
                    <div className="w-16 h-3 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
