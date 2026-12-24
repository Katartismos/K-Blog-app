/**
 * Post Management Actions Component
 *
 * Rendered side-by-side at the bottom-right of an article exclusively for
 * authorized users (post author or admin allowlist). Provides:
 * - "Edit Post" link to /blog/[slug]/edit
 * - "Delete Post" button with an accessible confirmation modal
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Loader2, Pencil, Trash2, X } from "lucide-react";
import { deletePost } from "@/app/actions/post";

interface PostManageActionsProps {
  postId: string;
  slug: string;
  title: string;
}

export default function PostManageActions({
  postId,
  slug,
  title,
}: PostManageActionsProps) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setIsModalOpen(false);
        setError("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen, isDeleting]);

  const handleClose = () => {
    if (isDeleting) return;
    setIsModalOpen(false);
    setError("");
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setError("");

    try {
      const response = await deletePost({ idOrSlug: postId });
      if (!response.success) {
        setError(response.error || "Failed to delete post.");
        setIsDeleting(false);
        return;
      }

      setIsModalOpen(false);
      router.push("/");
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while deleting the post.",
      );
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div className="mt-12 pt-6 border-t border-gray-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-3">
        <Link
          href={`/blog/${slug}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-stone-200 dark:border-slate-700 bg-stone-50 hover:bg-amber-50 dark:bg-slate-850 dark:hover:bg-slate-800 text-stone-800 dark:text-stone-100 hover:border-amber-500/60 hover:text-amber-800 dark:hover:text-amber-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          <Pencil className="w-4 h-4" aria-hidden="true" />
          <span>Edit Post</span>
        </Link>

        <button
          type="button"
          onClick={() => {
            setError("");
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 hover:bg-rose-600 dark:bg-rose-950/30 dark:hover:bg-rose-600 text-rose-700 hover:text-white dark:text-rose-400 dark:hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
          <span>Delete Post</span>
        </button>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={handleClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-post-title"
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shadow-2xl p-6 animate-entrance"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2
                  id="delete-post-title"
                  className="text-lg font-bold text-stone-900 dark:text-stone-100"
                >
                  Delete this post?
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={isDeleting}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-5">
              You are about to permanently delete{" "}
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                “{title}”
              </span>
              . This action cannot be undone.
            </p>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-stone-700 dark:text-stone-300 bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isDeleting ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Delete Post</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
