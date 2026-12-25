import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface CloudinarySignaturePayload {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  folder: string;
}

const USER_ID_SEGMENT_REGEX = /^[A-Za-z0-9_-]{1,128}$/;

/**
 * Returns the server-derived Cloudinary upload folder scoped to a specific user ID.
 * Prevents path traversal and establishes cryptographic ownership at upload time.
 */
export function getUserUploadFolder(userId: string): string {
  const safeUserId = (userId || "").trim();
  if (!USER_ID_SEGMENT_REGEX.test(safeUserId)) {
    throw new Error("Invalid user identifier for Cloudinary upload folder.");
  }
  return `blog-posts/${safeUserId}`;
}

/**
 * Generates cryptographic signature and upload parameters for direct client-side
 * uploads to Cloudinary CDN, bypassing serverless function size limits.
 */
export function generateUploadSignature(
  folder: string = "blog-posts",
): CloudinarySignaturePayload {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) must be set in environment variables.",
    );
  }

  const timestamp = Math.round(new Date().getTime() / 1000);
  const paramsToSign = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    signature,
    timestamp,
    apiKey,
    cloudName,
    folder,
  };
}

/**
 * Extracts the Cloudinary public_id from an image delivery URL hosted on this
 * app's configured cloud. Returns null for external or unrecognized URLs.
 */
export function extractCloudinaryPublicId(
  imageUrl: string,
  expectedCloudName?: string,
): string | null {
  try {
    const cloudName = expectedCloudName ?? process.env.CLOUDINARY_CLOUD_NAME;
    if (!cloudName || !imageUrl) return null;
    if (/(?:^|\/|\\)\.\.(?:\/|\\|$)|%2e%2e|%5c|\\/i.test(imageUrl)) {
      return null;
    }

    const parsed = new URL(imageUrl);
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== "res.cloudinary.com"
    ) {
      return null;
    }

    const prefix = `/${cloudName}/image/upload/`;
    if (!parsed.pathname.startsWith(prefix)) {
      return null;
    }

    const remainder = parsed.pathname.slice(prefix.length);
    const segments = remainder.split("/").filter(Boolean);
    if (segments.length === 0) return null;

    // If a version segment (e.g. v1788472461) exists, public_id follows the last one
    let lastVersionIdx = -1;
    for (let i = 0; i < segments.length; i++) {
      if (/^v\d+$/.test(segments[i])) {
        lastVersionIdx = i;
      }
    }

    let publicSegments: string[];
    if (lastVersionIdx >= 0) {
      publicSegments = segments.slice(lastVersionIdx + 1);
    } else {
      let startIdx = 0;
      while (
        startIdx < segments.length - 1 &&
        segments[startIdx].includes(",")
      ) {
        startIdx++;
      }
      publicSegments = segments.slice(startIdx);
    }

    if (publicSegments.length === 0) return null;

    const joined = publicSegments.join("/");
    let decoded = joined;
    try {
      decoded = decodeURIComponent(joined);
    } catch {
      // Keep raw joined path if decoding fails
    }

    const withoutExtension = decoded.replace(/\.[^./]+$/, "");
    if (!withoutExtension || withoutExtension.includes("\\")) {
      return null;
    }

    const normalizedSegments = withoutExtension.split("/");
    const hasInvalidSegment = normalizedSegments.some(
      (seg) =>
        !seg ||
        seg === "." ||
        seg === ".." ||
        /[\u0000-\u001f\u007f]/.test(seg),
    );
    if (hasInvalidSegment) {
      return null;
    }

    return withoutExtension;
  } catch {
    return null;
  }
}

/**
 * Best-effort deletion of a Cloudinary image asset by validated public_id.
 * Never throws so database mutations are never blocked or rolled back by
 * remote cleanup errors.
 */
export async function deleteCloudinaryAssetByPublicId(
  publicId: string,
): Promise<void> {
  if (!publicId) return;

  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
  } catch (error) {
    console.error(
      `Failed to delete Cloudinary asset "${publicId}":`,
      error,
    );
  }
}

/**
 * Best-effort deletion of a Cloudinary image asset by delivery URL.
 */
export async function deleteCloudinaryImage(imageUrl: string): Promise<void> {
  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId) return;
  await deleteCloudinaryAssetByPublicId(publicId);
}

export { cloudinary };
