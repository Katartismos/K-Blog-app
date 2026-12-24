import { cache } from "react";
import { eq, or, count, ilike, and } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { posts } from "@/lib/db/schema/posts";
import {
  CATEGORY_COLORS,
  CATEGORIES_LIST,
  type Article,
} from "@/lib/constants";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Serializes raw database post and author relation into Article interface
 * expected by UI components.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializePost(post: any): Article {
  const authorName = post.author?.name || "Admin User";
  const authorImage = post.author?.image || null;
  const category = (post.category || "TECHNOLOGY").toUpperCase();
  const categoryColor =
    post.categoryColor || CATEGORY_COLORS[category] || "bg-indigo-600";
  const date = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Unknown Date";

  return {
    _id: String(post.id),
    id: String(post.id),
    slug: post.slug || "",
    title: post.title || "Untitled",
    ...(post.content !== undefined ? { content: post.content } : {}),
    excerpt: post.excerpt || "No excerpt available.",
    category,
    categoryColor,
    imageUrl:
      post.imageUrl ||
      "https://placehold.co/800x600/374151/ffffff?text=No+Image",
    readTime: post.readTime || "5-min read",
    author: authorName,
    authorImage,
    date,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

/**
 * Fetches blog posts with author details, ordered from newest to oldest.
 * Supports optional category filtering and search query filtering directly at the database level.
 * Wrapped in React.cache() for per-request deduplication across Server Components.
 */
export const getPosts = cache(async (category?: string, query?: string, limit?: number) => {
  try {
    const isCategoryFiltered =
      category &&
      category.trim().length > 0 &&
      category.toUpperCase() !== "ALL";

    const isQueryFiltered = query && query.trim().length > 0;

    const catCondition = isCategoryFiltered
      ? eq(posts.category, category.trim().toUpperCase())
      : undefined;

    const pattern = isQueryFiltered ? `%${query.trim()}%` : null;
    const queryCondition = pattern
      ? or(
          ilike(posts.title, pattern),
          ilike(posts.excerpt, pattern),
          ilike(posts.category, pattern)
        )
      : undefined;

    let whereClause;
    if (catCondition && queryCondition) {
      whereClause = and(catCondition, queryCondition);
    } else if (catCondition) {
      whereClause = catCondition;
    } else if (queryCondition) {
      whereClause = queryCondition;
    }

    const rawPosts = await db.query.posts.findMany({
      columns: { content: false },
      where: whereClause,
      orderBy: (postsTable, { desc }) => [desc(postsTable.createdAt)],
      ...(limit ? { limit } : {}),
      with: {
        author: {
          columns: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return rawPosts;
  } catch (error) {
    console.error("DAL Error in getPosts:", error);
    return [];
  }
});

/**
 * Fast search helper for instant live search dropdown previews.
 * Delegates to getPosts() to share filtering logic and omit full HTML content.
 */
export const searchPosts = cache(async (query: string, limit = 6) => {
  const trimmed = (query || "").trim();
  if (!trimmed) return [];
  return getPosts(undefined, trimmed, limit);
});

/**
 * Retrieves a single post by slug or UUID with author relation.
 * Wrapped in React.cache() for per-request deduplication across Server Components.
 */
export const getPostBySlug = cache(async (slugOrId: string) => {
  try {
    const cleanId = (slugOrId || "").trim();
    let decodedSlug = cleanId;
    try {
      decodedSlug = decodeURIComponent(cleanId);
    } catch {
      // fallback to raw cleanId if decodeURIComponent fails on malformed input
    }
    const lowerSlug = decodedSlug.toLowerCase();

    const isUuid = UUID_REGEX.test(cleanId) || UUID_REGEX.test(lowerSlug);

    const post = await db.query.posts.findFirst({
      where: isUuid
        ? or(
            eq(posts.id, cleanId),
            eq(posts.slug, cleanId),
            eq(posts.slug, lowerSlug),
          )
        : or(eq(posts.slug, cleanId), eq(posts.slug, lowerSlug)),
      with: {
        author: {
          columns: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return post || null;
  } catch (error) {
    console.error(`DAL Error in getPostBySlug for "${slugOrId}":`, error);
    return null;
  }
});

/**
 * Calculates category distribution count via SQL aggregate GROUP BY query.
 * Replaces memory-heavy full array filtering with constant O(1) query complexity.
 */
export const getCategoryCounts = cache(async () => {
  try {
    const rawCounts = await db
      .select({
        category: posts.category,
        count: count(),
      })
      .from(posts)
      .groupBy(posts.category);

    const countMap = new Map<string, number>();
    for (const row of rawCounts) {
      if (row.category) {
        countMap.set(row.category.toUpperCase(), Number(row.count));
      }
    }

    return CATEGORIES_LIST.map((cat) => ({
      name: cat.charAt(0) + cat.slice(1).toLowerCase(),
      count: countMap.get(cat) || 0,
    }));
  } catch (error) {
    console.error("DAL Error in getCategoryCounts:", error);
    return CATEGORIES_LIST.map((cat) => ({
      name: cat.charAt(0) + cat.slice(1).toLowerCase(),
      count: 0,
    }));
  }
});
