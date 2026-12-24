/**
 * Article Grid Component
 *
 * Renders the 2x2 asymmetric grid layout for the latest articles
 * with staggered pure CSS entrance animations.
 */

import Link from "next/link";
import LatestArticleCard from "@/components/LatestArticle";
import type { Article } from "@/lib/constants";

interface ArticleGridProps {
  articles: Article[];
  hasMore?: boolean;
  disableViewTransitionSlugs?: Set<string>;
}

type BoxContent =
  | { type: "single"; article: Article }
  | { type: "pair"; articles: [Article, Article] }
  | null;

interface GridLayout {
  box1: BoxContent;
  box2: BoxContent;
  box3: BoxContent;
  box4: BoxContent;
}

function computeGridLayout(articles: Article[]): GridLayout {
  const posts = articles.slice(0, 6);
  const count = posts.length;

  if (count === 0) {
    return { box1: null, box2: null, box3: null, box4: null };
  }
  if (count === 1) {
    return {
      box1: { type: "single", article: posts[0] },
      box2: null,
      box3: null,
      box4: null,
    };
  }
  if (count === 2) {
    return {
      box1: { type: "single", article: posts[0] },
      box2: { type: "single", article: posts[1] },
      box3: null,
      box4: null,
    };
  }
  if (count === 3) {
    return {
      box1: { type: "single", article: posts[0] },
      box2: { type: "single", article: posts[1] },
      box3: { type: "single", article: posts[2] },
      box4: null,
    };
  }
  if (count === 4) {
    return {
      box1: { type: "single", article: posts[0] },
      box2: { type: "single", article: posts[1] },
      box3: { type: "single", article: posts[2] },
      box4: { type: "single", article: posts[3] },
    };
  }
  if (count === 5) {
    return {
      box1: { type: "single", article: posts[0] },
      box2: { type: "pair", articles: [posts[1], posts[2]] },
      box3: { type: "single", article: posts[3] },
      box4: { type: "single", article: posts[4] },
    };
  }

  return {
    box1: { type: "single", article: posts[0] },
    box2: { type: "pair", articles: [posts[1], posts[2]] },
    box3: { type: "pair", articles: [posts[3], posts[4]] },
    box4: { type: "single", article: posts[5] },
  };
}

function renderBox(
  box: BoxContent,
  baseIndex: number,
  disableViewTransitionSlugs?: Set<string>
) {
  if (!box) return null;
  if (box.type === "single") {
    return (
      <div
        key={box.article._id || box.article.slug || "single"}
        className="animate-entrance h-full flex w-full"
        style={{ animationDelay: `${baseIndex * 70 + 80}ms` }}
      >
        <LatestArticleCard
          article={box.article}
          isSmallCard={false}
          enableViewTransition={
            !disableViewTransitionSlugs?.has(box.article.slug || "")
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 h-full">
      {box.articles.map((article, idx) => (
        <div
          key={article._id || article.slug || idx}
          className="animate-entrance flex-1 flex w-full"
          style={{ animationDelay: `${(baseIndex + idx) * 70 + 80}ms` }}
        >
          <LatestArticleCard
            article={article}
            isSmallCard={true}
            enableViewTransition={
              !disableViewTransitionSlugs?.has(article.slug || "")
            }
          />
        </div>
      ))}
    </div>
  );
}

export default function ArticleGrid({
  articles,
  hasMore = false,
  disableViewTransitionSlugs,
}: ArticleGridProps) {
  if (articles.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800/80 p-8 shadow-sm animate-entrance">
        <p className="text-lg text-gray-500 dark:text-gray-400 font-medium">
          No articles found in this category.
        </p>
      </div>
    );
  }

  const grid = computeGridLayout(articles);

  return (
    <div className="grid gap-8 h-fit">
      {/* Row 1: Box 1 & Box 2 */}
      {(grid.box1 || grid.box2) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {renderBox(grid.box1, 0, disableViewTransitionSlugs)}
          {renderBox(grid.box2, 1, disableViewTransitionSlugs)}
        </div>
      )}

      {/* Row 2: Box 3 & Box 4 */}
      {(grid.box3 || grid.box4) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {renderBox(grid.box3, 3, disableViewTransitionSlugs)}
          {renderBox(grid.box4, 5, disableViewTransitionSlugs)}
        </div>
      )}

      {/* Load More Link */}
      {hasMore && (
        <div className="text-center pt-6 animate-entrance" style={{ animationDelay: "500ms" }}>
          <Link
            href="/others"
            className="inline-block px-6 py-2.5 border border-gray-300 dark:border-slate-700 text-gray-700 dark:text-gray-300 font-semibold rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 hover:border-amber-600 dark:hover:border-amber-500 transition cursor-pointer"
          >
            Load More
          </Link>
        </div>
      )}
    </div>
  );
}
