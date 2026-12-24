/**
 * Root / Home Page Loading Skeleton
 *
 * Composes shared zero-shift skeleton primitives matching the exact layout of
 * the home page (Header, full-bleed h-90 Featured Cards, Category Tabs,
 * 2x2 Asymmetric Article Grid, and Sidebar).
 */

import ArticleSkeleton from "@/components/ArticleSkeleton";
import {
  CategoryTabsSkeleton,
  FeaturedSectionSkeleton,
  HeaderSkeleton,
  SidebarSkeleton,
} from "@/components/SkeletonShell";

export default function Loading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading K-Blog"
      className="min-h-screen bg-stone-50 dark:bg-slate-950 text-stone-900 dark:text-stone-100 antialiased transition-colors duration-300"
    >
      <HeaderSkeleton activeNav="home" />

      <main className="max-w-[90%] mx-auto px-4 sm:px-2 lg:px-20 py-10">
        <FeaturedSectionSkeleton />

        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-3 border-b-2 border-stone-300 dark:border-slate-700">
            <div className="w-36 h-7 bg-stone-200 dark:bg-slate-800 rounded animate-shimmer" />
            <CategoryTabsSkeleton variant="pill" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            <div className="lg:col-span-2">
              <ArticleSkeleton />
            </div>

            <div className="lg:col-span-1">
              <SidebarSkeleton />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
