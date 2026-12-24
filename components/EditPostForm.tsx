/**
 * Edit Post Form Component
 *
 * Dedicated client form for editing an existing blog post's title, category,
 * excerpt, rich-text content (Tiptap), and optionally replacing the cover image.
 * Matches the styling and validation rules of app/new/page.tsx.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Loader2, RotateCcw } from "lucide-react";
import { getCloudinaryUploadSignature, updatePost } from "@/app/actions/post";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { CATEGORIES_LIST } from "@/lib/constants";
import TiptapEditor from "@/components/TiptapEditor";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
];

interface EditPostFormProps {
  post: {
    id: string;
    slug: string;
    title: string;
    category: string;
    excerpt: string;
    content: string;
    imageUrl: string;
  };
}

export default function EditPostForm({ post }: EditPostFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const normalizedCategory = (post.category || "TECHNOLOGY").toUpperCase();
  const initialCategory = (CATEGORIES_LIST as readonly string[]).includes(
    normalizedCategory,
  )
    ? normalizedCategory
    : "TECHNOLOGY";

  const [title, setTitle] = useState(post.title);
  const [category, setCategory] = useState(initialCategory);
  const [excerpt, setExcerpt] = useState(post.excerpt);
  const [contentHtml, setContentHtml] = useState(post.content);

  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Please select a PNG, JPG, WebP, or SVG image.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError("Image must be 10MB or smaller.");
      e.target.value = "";
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setSelectedImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleResetImage = () => {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl(null);
    setSelectedImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setLoadingStage("");
    setError("");

    const trimmedTitle = title.trim();
    const trimmedExcerpt = excerpt.trim();
    const plainText = contentHtml.replace(/<[^>]+>/g, "").trim();

    if (!trimmedTitle) {
      setError("Title is a required field.");
      setLoading(false);
      return;
    }

    if (!trimmedExcerpt) {
      setError("Short excerpt is a required field.");
      setLoading(false);
      return;
    }

    if (plainText.length < 30) {
      setError("Content must be at least 30 characters long.");
      setLoading(false);
      return;
    }

    try {
      let uploadedImageUrl: string | undefined;

      if (selectedImageFile) {
        setLoadingStage("Authorizing upload...");
        const sigResponse = await getCloudinaryUploadSignature();
        if (!sigResponse.success || !sigResponse.data) {
          throw new Error(
            sigResponse.error ||
              "Failed to authorize image upload with server.",
          );
        }

        setLoadingStage("Uploading image...");
        uploadedImageUrl = await uploadImageToCloudinary(
          selectedImageFile,
          sigResponse.data,
          {
            onProgress: (percent) => {
              setLoadingStage(`Uploading image (${percent}%)...`);
            },
          },
        );
      }

      setLoadingStage("Saving changes...");
      const response = await updatePost({
        idOrSlug: post.id,
        title: trimmedTitle,
        category,
        excerpt: trimmedExcerpt,
        content: contentHtml,
        ...(uploadedImageUrl ? { imageUrl: uploadedImageUrl } : {}),
      });

      if (!response.success) {
        setError(response.error || "Failed to update post.");
        setLoading(false);
        return;
      }

      router.push(`/blog/${response.data.slug}`);
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while saving your changes.",
      );
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800/60 rounded-2xl shadow-lg p-8 sm:p-10">
      <div className="mb-6">
        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-500 hover:text-amber-700 dark:text-stone-400 dark:hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to article</span>
        </Link>
      </div>

      <h1 className="text-3xl font-extrabold text-gray-900 dark:text-gray-100 mb-8 pb-4 border-b border-gray-100 dark:border-slate-800">
        Edit Post
      </h1>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm font-medium"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title Input */}
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            Post Title <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-700 focus:border-amber-700 transition duration-150 text-black dark:text-white bg-white dark:bg-slate-950"
            placeholder="Enter a captivating title"
          />
        </div>

        {/* Category Selection */}
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-700 focus:border-amber-700 transition duration-150 bg-white dark:bg-slate-950 text-gray-800 dark:text-gray-200"
          >
            <option value="TECHNOLOGY">Technology</option>
            <option value="TRAVEL">Travel</option>
            <option value="FOODS">Foods</option>
            <option value="LIFESTYLE">Lifestyle</option>
            <option value="FINANCE">Finance</option>
            <option value="GAMING">Gaming</option>
          </select>
        </div>

        {/* Optional Cover Image Replacement */}
        <div>
          <label
            htmlFor="coverImage"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2"
          >
            Cover Image{" "}
            <span className="text-gray-400 font-normal text-xs">
              (Optional — leave unchanged to keep current image, max 10MB)
            </span>
          </label>

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-4 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50/70 dark:bg-slate-950/60">
            <div className="relative w-full sm:w-44 h-28 rounded-lg overflow-hidden bg-stone-200 dark:bg-slate-800 shrink-0">
              {imagePreviewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imagePreviewUrl}
                  alt="New cover image preview"
                  className="w-full h-full object-cover"
                />
              ) : post.imageUrl ? (
                <Image
                  src={post.imageUrl}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="176px"
                />
              ) : null}
            </div>

            <div className="flex flex-col gap-2 min-w-0">
              <input
                ref={fileInputRef}
                type="file"
                id="coverImage"
                name="image"
                accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
                onChange={handleImageChange}
                className="sr-only"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-amber-50 dark:bg-slate-800 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-slate-700 hover:bg-amber-100 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {selectedImageFile ? "Choose Another Image" : "Replace Image"}
                  </span>
                </button>

                {selectedImageFile && (
                  <button
                    type="button"
                    onClick={handleResetImage}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Keep current image</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                {selectedImageFile
                  ? `Selected: ${selectedImageFile.name}`
                  : "Currently using existing cover image."}
              </p>
            </div>
          </div>
        </div>

        {/* Short Excerpt Input */}
        <div>
          <label
            htmlFor="excerpt"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1"
          >
            Short Excerpt <span className="text-red-600">*</span>
          </label>
          <textarea
            id="excerpt"
            name="excerpt"
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            required
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-700 focus:border-amber-700 transition duration-150 resize-y text-black dark:text-white bg-white dark:bg-slate-950"
            placeholder="Brief summary of your post..."
          />
        </div>

        {/* Rich Text Editor (Tiptap) */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Content <span className="text-red-600">*</span>{" "}
            <span className="text-gray-400 font-normal text-xs">
              (min. 30 characters)
            </span>
          </label>
          <TiptapEditor
            initialContent={post.content}
            onChange={setContentHtml}
          />
        </div>

        {/* Form Actions */}
        <div className="pt-4 flex flex-wrap items-center justify-end gap-3">
          <Link
            href={`/blog/${post.slug}`}
            className="py-3 px-6 rounded-full text-sm font-semibold text-stone-700 dark:text-stone-300 bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className={`inline-flex items-center justify-center gap-2 py-3 px-8 rounded-full text-white text-sm font-semibold shadow-md transition duration-200 cursor-pointer ${
              loading
                ? "bg-amber-500 cursor-not-allowed"
                : "bg-amber-700 hover:bg-amber-800 hover:shadow-lg"
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{loadingStage || "Saving..."}</span>
              </>
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
