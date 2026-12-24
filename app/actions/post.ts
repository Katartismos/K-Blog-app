"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createSafeAction } from "@/lib/actions/action-wrapper";
import { postRepository } from "@/lib/posts/repository";

/**
 * Shared validator for Cloudinary image URLs.
 * Accepts only valid HTTPS URLs hosted on res.cloudinary.com.
 */
const cloudinaryImageUrlSchema = z
  .string()
  .min(1, "An image is required.")
  .url("Invalid image URL format.")
  .refine(
    (url) => {
      try {
        const parsed = new URL(url);
        return (
          parsed.protocol === "https:" &&
          parsed.hostname === "res.cloudinary.com"
        );
      } catch {
        return false;
      }
    },
    {
      message: "Image must be a valid HTTPS URL hosted on res.cloudinary.com.",
    },
  );

/**
 * 1. Cloudinary Upload Signature Action
 * Protected by Better Auth session and Arcjet defense.
 */
const getSignatureSchema = z
  .preprocess(
    (val) => val ?? {},
    z.object({
      folder: z.string().optional(),
    }),
  )
  .optional()
  .default({});

export const getCloudinaryUploadSignature = createSafeAction(
  getSignatureSchema,
  async (input) => {
    const folder = input?.folder || "blog-posts";
    return postRepository.generateUploadSignature(folder);
  },
  { requireAuth: true },
);

/**
 * 2. Create Post Action
 * Supports both FormData and plain object payloads.
 */
const createPostSchema = z.preprocess(
  (val) => {
    if (val instanceof FormData) {
      const getVal = (key: string) => {
        const v = val.get(key);
        if (typeof v === "string") {
          const trimmed = v.trim();
          return trimmed.length > 0 ? trimmed : undefined;
        }
        return undefined;
      };

      return {
        title: getVal("title"),
        content: val.get("content") ?? "",
        excerpt: getVal("excerpt"),
        category: getVal("category"),
        imageUrl: getVal("imageUrl"),
        slug: getVal("slug"),
      };
    }
    return val;
  },
  z.object({
    title: z.string().min(1, "Title is a required field."),
    content: z.string().min(1, "Content is a required field."),
    excerpt: z.string().nullable().optional(),
    category: z.string().min(1, "Category is a required field."),
    imageUrl: cloudinaryImageUrlSchema,
    slug: z.string().nullable().optional(),
  }),
);

export const createPost = createSafeAction(
  createPostSchema,
  async (input, { user }) => {
    const newPost = await postRepository.createPost(
      {
        title: input.title,
        content: input.content,
        category: input.category,
        imageUrl: input.imageUrl,
        excerpt: input.excerpt,
        slug: input.slug,
      },
      user,
    );

    // Revalidate paths for immediate feed updates
    revalidatePath("/");
    revalidatePath("/others");

    return newPost;
  },
  { requireAuth: true },
);

/**
 * 3. Update Post Action
 * Requires author ownership or admin role.
 */
const updatePostSchema = z.preprocess(
  (val) => {
    if (val instanceof FormData) {
      const getVal = (key: string) => {
        const v = val.get(key);
        if (typeof v === "string") {
          const trimmed = v.trim();
          return trimmed.length > 0 ? trimmed : undefined;
        }
        return undefined;
      };

      return {
        idOrSlug: getVal("idOrSlug"),
        title: getVal("title"),
        content: val.get("content") ? String(val.get("content")) : undefined,
        excerpt: getVal("excerpt"),
        category: getVal("category"),
        imageUrl: getVal("imageUrl"),
        slug: getVal("slug"),
      };
    }
    return val;
  },
  z.object({
    idOrSlug: z.string().min(1, "Post ID or slug is required."),
    title: z.string().min(1).nullable().optional(),
    content: z.string().nullable().optional(),
    excerpt: z.string().nullable().optional(),
    category: z.string().nullable().optional(),
    imageUrl: cloudinaryImageUrlSchema.nullable().optional(),
    slug: z.string().nullable().optional(),
  }),
);

export const updatePost = createSafeAction(
  updatePostSchema,
  async (input, { user }) => {
    const { updatedPost, previousSlug } = await postRepository.updatePost(
      input.idOrSlug,
      {
        title: input.title,
        content: input.content,
        excerpt: input.excerpt,
        category: input.category,
        imageUrl: input.imageUrl,
        slug: input.slug,
      },
      user,
    );

    // Revalidate caches
    revalidatePath("/");
    revalidatePath("/others");
    revalidatePath(`/blog/${previousSlug}`);
    if (updatedPost.slug !== previousSlug) {
      revalidatePath(`/blog/${updatedPost.slug}`);
    }

    return updatedPost;
  },
  { requireAuth: true },
);

/**
 * 4. Delete Post Action
 * Requires author ownership or admin role.
 */
const deletePostSchema = z.object({
  idOrSlug: z.string().min(1, "Post ID or slug is required."),
});

export const deletePost = createSafeAction(
  deletePostSchema,
  async (input, { user }) => {
    const deleted = await postRepository.deletePost(input.idOrSlug, user);

    revalidatePath("/");
    revalidatePath("/others");
    revalidatePath(`/blog/${deleted.slug}`);

    return {
      message: "Post deleted successfully",
      id: deleted.id,
      slug: deleted.slug,
    };
  },
  { requireAuth: true },
);
