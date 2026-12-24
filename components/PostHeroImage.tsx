/**
 * Post Hero Image Component
 *
 * Displays the article hero image preserving View Transition continuity.
 * When `canManage` is true (author or admin), renders an "Edit Image" button
 * at the bottom-right with local preview, Save/Cancel confirmation, upload
 * progress feedback, and direct Cloudinary upload via server signature.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Check, Loader2, X } from "lucide-react";
import { getCloudinaryUploadSignature, updatePost } from "@/app/actions/post";
import { uploadImageToCloudinary } from "@/lib/cloudinary";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/svg+xml",
];

interface PostHeroImageProps {
  postId: string;
  imageUrl: string;
  title: string;
  slug: string;
  canManage: boolean;
}

export default function PostHeroImage({
  postId,
  imageUrl,
  title,
  slug,
  canManage,
}: PostHeroImageProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [savedUrl, setSavedUrl] = useState(imageUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [progressStage, setProgressStage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const activeUrl = previewUrl || savedUrl;

  if (!activeUrl && !canManage) {
    return null;
  }

  const clearSelection = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    setProgressStage("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!selectedFile) return;

    setIsSaving(true);
    setError("");
    setProgressStage("Authorizing...");

    try {
      const sigResponse = await getCloudinaryUploadSignature();
      if (!sigResponse.success || !sigResponse.data) {
        throw new Error(
          sigResponse.error || "Failed to authorize image upload.",
        );
      }

      setProgressStage("Uploading (0%)...");
      const secureUrl = await uploadImageToCloudinary(
        selectedFile,
        sigResponse.data,
        {
          onProgress: (percent) => {
            setProgressStage(`Uploading (${percent}%)...`);
          },
        },
      );

      setProgressStage("Saving...");
      const updateResponse = await updatePost({
        idOrSlug: postId,
        imageUrl: secureUrl,
      });

      if (!updateResponse.success) {
        throw new Error(
          updateResponse.error || "Failed to save updated image.",
        );
      }

      setSavedUrl(secureUrl);
      clearSelection();
      router.refresh();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while updating the image.",
      );
      setProgressStage("");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="w-full h-64 sm:h-96 relative overflow-hidden bg-stone-200 dark:bg-slate-800"
      style={{
        viewTransitionName: slug ? `post-image-${slug}` : undefined,
      }}
    >
      {previewUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={previewUrl}
          alt={`Preview for ${title}`}
          className="w-full h-full object-cover"
        />
      ) : savedUrl ? (
        <Image
          src={savedUrl}
          alt={title}
          className="object-cover"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 896px"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-stone-500 dark:text-stone-400 text-sm">
          No cover image
        </div>
      )}

      {canManage && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
            className="sr-only"
            aria-label="Choose a new article image"
            onChange={handleFileChange}
          />

          {/* Preview badge when a new local image is selected */}
          {selectedFile && !isSaving && (
            <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full bg-black/65 text-white text-xs font-medium backdrop-blur-md border border-white/15">
              Preview — not saved yet
            </div>
          )}

          {/* Inline error toast at bottom-left */}
          {error && (
            <div
              role="alert"
              className="absolute bottom-4 left-4 z-10 max-w-xs sm:max-w-sm flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-950/90 text-rose-100 text-xs font-medium backdrop-blur-md border border-rose-500/40 shadow-lg"
            >
              <span className="line-clamp-2">{error}</span>
              <button
                type="button"
                onClick={() => setError("")}
                aria-label="Dismiss error"
                className="shrink-0 p-0.5 rounded hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Bottom-right control: Edit Image OR Preview Save/Cancel bar */}
          {!selectedFile ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-4 right-4 z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-black/65 hover:bg-black/80 text-white text-xs font-semibold backdrop-blur-md border border-white/20 shadow-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Edit Image</span>
            </button>
          ) : (
            <div className="absolute bottom-4 right-4 z-10 flex items-center gap-2 p-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/20 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  clearSelection();
                }}
                disabled={isSaving}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-white/90 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-sm transition-colors cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2
                      className="w-3.5 h-3.5 animate-spin"
                      aria-hidden="true"
                    />
                    <span>{progressStage || "Saving..."}</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Save Image</span>
                  </>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
