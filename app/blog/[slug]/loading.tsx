/**
 * Single Blog Post Page Loading Skeleton
 *
 * Mirrors the exact layout of BlogPostPage (sticky header, centered max-w-4xl
 * article card, hero image placeholder, category pill, title, author meta,
 * and prose paragraphs) to prevent layout shift during navigation.
 */

import { HeaderSkeleton } from "@/components/SkeletonShell";

export default function BlogPostLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading article"
      className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-gray-100 antialiased flex flex-col transition-colors duration-300"
    >
      <HeaderSkeleton activeNav="home" />

      <main className="grow max-w-[90%] mx-auto px-4 sm:px-2 lg:px-20 py-10 w-full mt-10">
        <article className="max-w-4xl mx-auto bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800/60 rounded-2xl shadow-xl overflow-hidden">
          {/* Hero Image Skeleton */}
          <div className="w-full h-64 sm:h-96 bg-stone-200 dark:bg-slate-800 animate-shimmer" />

          <div className="p-8 sm:p-12">
            {/* Category Pill */}
            <div className="mb-4">
              <div className="w-24 h-6 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer" />
            </div>

            {/* Title Lines */}
            <div className="space-y-3 mb-6">
              <div className="w-11/12 h-9 sm:h-12 bg-stone-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
              <div className="w-2/3 h-9 sm:h-12 bg-stone-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
            </div>

            {/* Author Meta Row */}
            <div className="flex items-center gap-3 mb-10 pb-6 border-b border-gray-100 dark:border-slate-800">
              <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-slate-800 animate-shimmer shrink-0" />
              <div className="w-28 h-4 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
              <div className="w-20 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-20 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
            </div>

            {/* Prose Content Skeleton */}
            <div className="space-y-4">
              <div className="w-full h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-full h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-5/6 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-2/5 h-6 bg-stone-200 dark:bg-slate-800 rounded mt-6 animate-shimmer" />
              <div className="w-full h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-11/12 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-4/5 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-full h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
              <div className="w-3/4 h-4 bg-stone-100 dark:bg-slate-850 rounded animate-shimmer" />
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
