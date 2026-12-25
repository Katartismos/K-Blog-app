import sanitizeHtml from "sanitize-html";
import { eq, and, ne, ilike, or } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { posts, type Post } from "@/lib/db/schema/posts";
import { CATEGORY_COLORS } from "@/lib/constants";
import {
  canDeleteCloudinaryAsset,
  canManagePost,
} from "@/lib/auth/permissions";
import {
  deleteCloudinaryAssetByPublicId,
  extractCloudinaryPublicId,
  generateUploadSignature,
  getUserUploadFolder,
} from "@/lib/cloudinary-server";

/**
 * UUID regex for matching database primary keys.
 */
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * HTML Sanitization configuration to prevent stored XSS attacks.
 */
const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p",
    "br",
    "strong",
    "em",
    "u",
    "s",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "ul",
    "ol",
    "li",
    "blockquote",
    "hr",
    "a",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
  },
  allowedSchemes: ["http", "https", "mailto"],
};

export interface CreatePostDTO {
  title: string;
  content: string;
  category: string;
  imageUrl: string;
  excerpt?: string | null;
  slug?: string | null;
}

export interface UpdatePostDTO {
  title?: string | null;
  content?: string | null;
  excerpt?: string | null;
  category?: string | null;
  imageUrl?: string | null;
  slug?: string | null;
}

export interface UserContext {
  id: string;
  email?: string | null;
  emailVerified?: boolean | null;
  role?: string;
}

/**
 * Derives a SQL where clause matching either post UUID or slug safely.
 */
export function getPostIdentifierFilter(idOrSlug: string) {
  return UUID_REGEX.test(idOrSlug)
    ? eq(posts.id, idOrSlug)
    : eq(posts.slug, idOrSlug);
}

/**
 * Derives an SEO-friendly unique slug, resolving collisions with a random suffix.
 */
export async function generateUniqueSlug(
  title: string,
  customSlug?: string | null,
  excludePostId?: string,
): Promise<string> {
  const base = (customSlug || title)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const baseSlug = base || "post";

  const conditions = [eq(posts.slug, baseSlug)];
  if (excludePostId) {
    conditions.push(ne(posts.id, excludePostId));
  }

  const [existing] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(and(...conditions))
    .limit(1);

  if (!existing) {
    return baseSlug;
  }

  const uniqueSuffix = Math.random().toString(36).substring(2, 7);
  return `${baseSlug}-${uniqueSuffix}`;
}

/**
 * Sanitizes rich text HTML and enforces minimum length invariant.
 */
export function sanitizePostContent(rawHtml: string): {
  sanitizedHtml: string;
  plainText: string;
  readTime: string;
} {
  const sanitizedHtml = sanitizeHtml(rawHtml, SANITIZE_OPTIONS);
  const plainText = sanitizedHtml.replace(/<[^>]+>/g, " ").trim();

  if (plainText.length < 30) {
    throw new Error("Content must be at least 30 characters long.");
  }

  const words = plainText.split(/\s+/).filter(Boolean).length;
  const readTime = `${Math.max(1, Math.ceil(words / 200))}-min read`;

  return { sanitizedHtml, plainText, readTime };
}

/**
 * Deep Post Repository Module
 * Encapsulates data persistence, sanitization, slug generation, and media signing.
 */
export class PostRepository {
  /**
   * Retrieves a single post by UUID or slug directly from the database.
   */
  async findByIdentifier(idOrSlug: string): Promise<Post | null> {
    const [post] = await db
      .select()
      .from(posts)
      .where(getPostIdentifierFilter(idOrSlug))
      .limit(1);

    return post || null;
  }

  /**
   * Generates a signed authorization payload for direct client browser uploads
   * scoped strictly to the authenticated user's folder (`blog-posts/<userId>`).
   */
  async generateUploadSignature(userId: string) {
    const folder = getUserUploadFolder(userId);
    return generateUploadSignature(folder);
  }

  /**
   * Safely deletes a Cloudinary asset only when the acting user is authorized
   * to delete that asset AND no remaining post references its canonical public_id.
   */
  private async cleanupUnusedCloudinaryImage(
    imageUrl: string,
    user: UserContext,
  ): Promise<void> {
    const publicId = extractCloudinaryPublicId(imageUrl);
    if (!publicId) return;

    if (!canDeleteCloudinaryAsset(user, publicId)) {
      return;
    }

    try {
      const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");
      const encodedPublicId = publicId
        .split("/")
        .map(encodeURIComponent)
        .join("/");

      const candidates = await db
        .select({ imageUrl: posts.imageUrl })
        .from(posts)
        .where(
          or(
            ilike(posts.imageUrl, `%/${escapeLike(publicId)}%`),
            ilike(posts.imageUrl, `%/${escapeLike(encodedPublicId)}%`),
          ),
        );

      const stillReferenced = candidates.some(
        (row) => extractCloudinaryPublicId(row.imageUrl) === publicId,
      );
      if (stillReferenced) return;
    } catch (error) {
      console.error(
        `Failed to verify Cloudinary asset references for "${publicId}":`,
        error,
      );
      // Fail safe: retain the asset if reference check fails
      return;
    }

    await deleteCloudinaryAssetByPublicId(publicId);
  }

  /**
   * Inserts a new blog post after running sanitization, slug collision resolution, and metadata derivation.
   */
  async createPost(input: CreatePostDTO, user: UserContext): Promise<Post> {
    const { sanitizedHtml, plainText, readTime } = sanitizePostContent(input.content);

    // Derive excerpt
    const excerpt =
      input.excerpt && input.excerpt.trim()
        ? input.excerpt.trim()
        : plainText.length > 160
          ? `${plainText.substring(0, 157)}...`
          : plainText || input.title;

    // Derive category and color
    const categoryUpper = input.category.toUpperCase();
    const categoryColor =
      CATEGORY_COLORS[categoryUpper] ||
      CATEGORY_COLORS[input.category] ||
      "bg-gray-600";

    // Generate unique slug
    const slug = await generateUniqueSlug(input.title, input.slug);

    const [newPost] = await db
      .insert(posts)
      .values({
        title: input.title,
        slug,
        content: sanitizedHtml,
        excerpt,
        category: categoryUpper,
        categoryColor,
        imageUrl: input.imageUrl,
        readTime,
        userId: user.id,
      })
      .returning();

    return newPost;
  }

  /**
   * Updates an existing blog post verifying ownership or administrator status.
   */
  async updatePost(
    idOrSlug: string,
    input: UpdatePostDTO,
    user: UserContext,
  ): Promise<{ updatedPost: Post; previousSlug: string }> {
    const existingPost = await this.findByIdentifier(idOrSlug);
    if (!existingPost) {
      throw new Error(`Post not found with identifier "${idOrSlug}"`);
    }

    if (!canManagePost(user, existingPost)) {
      throw new Error("You are not authorized to update this post.");
    }

    // Keep existing slug stable when editing title; only regenerate on explicit slug change
    let slug = existingPost.slug;
    if (input.slug && input.slug !== existingPost.slug) {
      slug = await generateUniqueSlug(
        input.title || existingPost.title,
        input.slug,
        existingPost.id,
      );
    }

    // Determine category & color
    const category = input.category
      ? input.category.toUpperCase()
      : existingPost.category;
    const categoryColor = input.category
      ? CATEGORY_COLORS[category] || "bg-gray-600"
      : existingPost.categoryColor;

    // Determine content, excerpt, and readTime
    let content = existingPost.content;
    let excerpt = existingPost.excerpt;
    let readTime = existingPost.readTime;

    if (input.content) {
      const sanitized = sanitizePostContent(input.content);
      content = sanitized.sanitizedHtml;
      readTime = sanitized.readTime;

      if (!input.excerpt) {
        excerpt =
          sanitized.plainText.length > 160
            ? `${sanitized.plainText.substring(0, 157)}...`
            : sanitized.plainText || input.title || existingPost.title;
      }
    }

    if (input.excerpt) {
      excerpt = input.excerpt.trim();
    }

    const [updatedPost] = await db
      .update(posts)
      .set({
        title: input.title ?? existingPost.title,
        slug,
        content,
        excerpt,
        category,
        categoryColor,
        imageUrl: input.imageUrl ?? existingPost.imageUrl,
        readTime,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, existingPost.id))
      .returning();

    if (input.imageUrl && input.imageUrl !== existingPost.imageUrl) {
      await this.cleanupUnusedCloudinaryImage(existingPost.imageUrl, user);
    }

    return { updatedPost, previousSlug: existingPost.slug };
  }

  /**
   * Deletes a post verifying author ownership or administrator status.
   */
  async deletePost(
    idOrSlug: string,
    user: UserContext,
  ): Promise<{ id: string; slug: string }> {
    const existingPost = await this.findByIdentifier(idOrSlug);
    if (!existingPost) {
      throw new Error(`Post not found with identifier "${idOrSlug}"`);
    }

    if (!canManagePost(user, existingPost)) {
      throw new Error("You are not authorized to delete this post.");
    }

    await db.delete(posts).where(eq(posts.id, existingPost.id));
    await this.cleanupUnusedCloudinaryImage(existingPost.imageUrl, user);

    return {
      id: existingPost.id,
      slug: existingPost.slug,
    };
  }
}

export const postRepository = new PostRepository();
