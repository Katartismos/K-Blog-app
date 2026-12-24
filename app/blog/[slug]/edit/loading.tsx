/**
 * Edit Post Page Loading Skeleton
 *
 * Mirrors the layout of EditPostForm (sticky header + centered max-w-3xl
 * form card) for zero layout shift when navigating to /blog/[slug]/edit.
 */

import { HeaderSkeleton } from "@/components/SkeletonShell";

export default function EditPostLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading post editor"
      className="min-h-screen bg-gray-50 dark:bg-slate-950 antialiased flex flex-col transition-colors duration-300"
    >
      <HeaderSkeleton activeNav="home" />

      <main className="grow max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full mt-10">
        <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800/60 rounded-2xl shadow-lg p-8 sm:p-10 space-y-6">
          <div className="w-28 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-40 h-9 bg-stone-200 dark:bg-slate-800 rounded-lg pb-4 animate-shimmer" />

          <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
            <div className="w-24 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-full h-12 bg-stone-100 dark:bg-slate-850 rounded-lg animate-shimmer" />
          </div>

          <div className="space-y-2">
            <div className="w-20 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-full h-12 bg-stone-100 dark:bg-slate-850 rounded-lg animate-shimmer" />
          </div>

          <div className="p-4 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center gap-4">
            <div className="w-44 h-28 bg-stone-200 dark:bg-slate-800 rounded-lg animate-shimmer shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="w-32 h-8 bg-stone-200 dark:bg-slate-800 rounded-full animate-shimmer" />
              <div className="w-48 h-3.5 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="w-28 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-full h-20 bg-stone-100 dark:bg-slate-850 rounded-lg animate-shimmer" />
          </div>

          <div className="space-y-2">
            <div className="w-24 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-full h-72 bg-stone-100 dark:bg-slate-850 rounded-lg animate-shimmer" />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <div className="w-24 h-11 bg-stone-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-36 h-11 bg-amber-700/40 dark:bg-amber-600/40 rounded-full animate-shimmer" />
          </div>
        </div>
      </main>
    </div>
  );
}
