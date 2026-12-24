/**
 * Home Page (Server Component)
 *
 * Implements a modern React Server Component architecture:
 * - Direct cached Data Access Layer (DAL) queries with React.cache per-request deduplication
 * - URL-driven category filtering (?category=...) and search query filtering (?q=...)
 * - Independent React 19 <Suspense> streaming boundaries with matched zero-shift skeletons
 *   so the shell renders immediately without top-level DB awaits blocking paint.
 * - Preserves the earthen amber/slate brand identity with micro-elevation card states
 */

import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeaturedArticleCard from "@/components/FeaturedArticle";
import ArticleGrid from "@/components/ArticleGrid";
import ArticleSkeleton from "@/components/ArticleSkeleton";
import CategoryTabs from "@/components/CategoryTabs";
import Sidebar from "@/components/Sidebar";
import {
  CategoryTabsSkeleton,
  FeaturedSectionSkeleton,
  SidebarSkeleton,
} from "@/components/SkeletonShell";
import { getPosts, getCategoryCounts, serializePost } from "@/lib/dal/posts";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

async function FeaturedSection({ isFiltered }: { isFiltered: boolean }) {
  // Unfiltered home shares getPosts() via React.cache() with FilteredArticleSection (1 query).
  // Filtered home fetches only the 3 featured rows (shared with FilteredArticleSection for dedup).
  const rawPosts = isFiltered
    ? await getPosts(undefined, undefined, 3)
    : await getPosts();
  const featuredArticles = rawPosts.slice(0, 3).map(serializePost);

  return (
    <section className="mb-16">
      <h2 className="sr-only">Featured Articles</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {featuredArticles.map((article, idx) => (
          <FeaturedArticleCard
            key={article._id || idx}
            article={article}
            index={idx}
          />
        ))}
      </div>

      <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div>
          <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">
            EXPLORE OUR LATEST ARTICLES
          </h3>
          <p className="text-amber-700 dark:text-amber-500 text-sm font-medium mt-0.5">
            Join our editorial community.
          </p>
        </div>
      </div>
    </section>
  );
}

async function CategoryTabsSection({
  activeCategory,
}: {
  activeCategory: string;
}) {
  const topicsInfo = await getCategoryCounts();
  const categoryNames = topicsInfo.map((t) => t.name);

  return (
    <Suspense fallback={<CategoryTabsSkeleton variant="pill" />}>
      <CategoryTabs
        categories={categoryNames}
        activeCategory={activeCategory}
        variant="pill"
      />
    </Suspense>
  );
}

async function FilteredArticleSection({
  activeCategory,
  activeQuery,
}: {
  activeCategory: string;
  activeQuery: string;
}) {
  const isCategoryFiltered =
    activeCategory.trim().length > 0 &&
    activeCategory.toLowerCase() !== "all";
  const isQueryFiltered = activeQuery.length > 0;

  if (!isCategoryFiltered && !isQueryFiltered) {
    const rawPosts = await getPosts();
    const postsToUse = rawPosts.map(serializePost);
    return (
      <ArticleGrid
        articles={postsToUse.slice(3, 9)}
        hasMore={postsToUse.length > 9}
      />
    );
  }

  if (isCategoryFiltered && !isQueryFiltered) {
    const [rawPosts, featuredRaw] = await Promise.all([
      getPosts(activeCategory),
      getPosts(undefined, undefined, 3),
    ]);
    const featuredSlugs = new Set(
      featuredRaw
        .map((p) => p.slug)
        .filter((slug): slug is string => Boolean(slug))
    );
    const postsToUse = rawPosts.map(serializePost);
    return (
      <ArticleGrid
        articles={postsToUse.slice(0, 6)}
        hasMore={postsToUse.length > 6}
        disableViewTransitionSlugs={featuredSlugs}
      />
    );
  }

  const rawPosts = await getPosts(
    isCategoryFiltered ? activeCategory : undefined,
    activeQuery
  );
  const postsToUse = rawPosts.map(serializePost);
  return (
    <ArticleGrid
      articles={postsToUse.slice(0, 6)}
      hasMore={postsToUse.length > 6}
    />
  );
}

async function SidebarSection({ activeCategory }: { activeCategory: string }) {
  const topicsInfo = await getCategoryCounts();
  return <Sidebar topics={topicsInfo} selectedTag={activeCategory} />;
}

export default async function Page({ searchParams }: PageProps) {
  // 1. Parallel request-level checks (zero DB awaits blocking Suspense streaming)
  const [cookieStore, session, resolvedParams] = await Promise.all([
    cookies(),
    auth(),
    searchParams,
  ]);
  const isGuest = cookieStore.get("guest_mode")?.value === "true";

  if (!session?.user && !isGuest) {
    redirect("/welcome");
  }

  // 2. Resolve URL Search Params
  const activeCategory = resolvedParams.category || "All";
  const activeQuery = (resolvedParams.q || "").trim();
  const isCategoryFiltered =
    activeCategory.trim().length > 0 &&
    activeCategory.toLowerCase() !== "all";
  const isFiltered = isCategoryFiltered || activeQuery.length > 0;

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-slate-950 text-stone-900 dark:text-stone-100 antialiased transition-colors duration-300">
      <Header />

      <main className="max-w-[90%] mx-auto px-4 sm:px-2 lg:px-20 py-10">
        {/* If search query is active, show search banner; otherwise stream Featured editorial section */}
        {activeQuery ? (
          <div className="mb-12 p-6 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider font-semibold text-amber-700 dark:text-amber-500">
                Search Results
              </span>
              <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                Articles matching “{activeQuery}”
              </h2>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 transition-colors"
            >
              Clear search &times;
            </Link>
          </div>
        ) : (
          <Suspense fallback={<FeaturedSectionSkeleton />}>
            <FeaturedSection isFiltered={isFiltered} />
          </Suspense>
        )}

        {/* What's New Section: Category-Filtered Grid */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-3 border-b-2 border-amber-700 dark:border-amber-600">
            <h3 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
              {activeQuery
                ? `Results for “${activeQuery}”`
                : activeCategory.toUpperCase() === "ALL"
                  ? "WHAT'S NEW"
                  : activeCategory.toUpperCase()}
            </h3>

            {/* Horizontal category tabs island */}
            <Suspense fallback={<CategoryTabsSkeleton variant="pill" />}>
              <CategoryTabsSection activeCategory={activeCategory} />
            </Suspense>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            {/* Articles Column */}
            <div className="lg:col-span-2">
              <Suspense
                key={`${activeCategory}-${activeQuery}`}
                fallback={<ArticleSkeleton />}
              >
                <FilteredArticleSection
                  activeCategory={activeCategory}
                  activeQuery={activeQuery}
                />
              </Suspense>
            </div>

            {/* Sidebar Column */}
            <div className="lg:col-span-1">
              <Suspense fallback={<SidebarSkeleton />}>
                <SidebarSection activeCategory={activeCategory} />
              </Suspense>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
