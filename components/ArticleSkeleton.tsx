/**
 * Article Skeleton Component
 *
 * Provides a high-fidelity shimmering placeholder matching the
 * asymmetric 2x2 grid layout while articles are streaming under React 19 Suspense.
 */

export default function ArticleSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading articles"
      className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full"
    >
      {/* Box 1 Skeleton: Regular Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm p-4 space-y-4">
        <div className="w-full h-48 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
        <div className="space-y-2">
          <div className="w-20 h-4 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          <div className="w-4/5 h-6 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-full h-4 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          <div className="w-2/3 h-4 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
        </div>
        <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-slate-800/60">
          <div className="w-24 h-3 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
        </div>
      </div>

      {/* Box 2 Skeleton: Two Horizontal Cards */}
      <div className="flex flex-col gap-8 h-full">
        <div className="flex flex-1 min-h-32.5 bg-white dark:bg-slate-900 rounded-xl p-3 gap-3 shadow-sm">
          <div className="w-1/3 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
          <div className="w-2/3 flex flex-col justify-center space-y-2">
            <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-full h-4 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-24 h-3 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          </div>
        </div>

        <div className="flex flex-1 min-h-32.5 bg-white dark:bg-slate-900 rounded-xl p-3 gap-3 shadow-sm">
          <div className="w-1/3 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
          <div className="w-2/3 flex flex-col justify-center space-y-2">
            <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-full h-4 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-24 h-3 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          </div>
        </div>
      </div>

      {/* Box 3 Skeleton: Two Horizontal Cards */}
      <div className="flex flex-col gap-8 h-full">
        <div className="flex flex-1 min-h-32.5 bg-white dark:bg-slate-900 rounded-xl p-3 gap-3 shadow-sm">
          <div className="w-1/3 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
          <div className="w-2/3 flex flex-col justify-center space-y-2">
            <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-full h-4 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-24 h-3 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          </div>
        </div>

        <div className="flex flex-1 min-h-32.5 bg-white dark:bg-slate-900 rounded-xl p-3 gap-3 shadow-sm">
          <div className="w-1/3 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
          <div className="w-2/3 flex flex-col justify-center space-y-2">
            <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-full h-4 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
            <div className="w-24 h-3 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          </div>
        </div>
      </div>

      {/* Box 4 Skeleton: Regular Card */}
      <div className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-sm p-4 space-y-4">
        <div className="w-full h-48 bg-gray-200 dark:bg-slate-800 rounded-lg animate-shimmer" />
        <div className="space-y-2">
          <div className="w-20 h-4 bg-gray-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          <div className="w-4/5 h-6 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-full h-4 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
          <div className="w-2/3 h-4 bg-gray-100 dark:bg-slate-850 rounded animate-shimmer" />
        </div>
        <div className="flex justify-between pt-2 border-t border-gray-100 dark:border-slate-800/60">
          <div className="w-24 h-3 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
          <div className="w-16 h-3 bg-gray-200 dark:bg-slate-800 rounded animate-shimmer" />
        </div>
      </div>
    </div>
  );
}
