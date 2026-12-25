/**
 * Centralized Post Authorization & Double-Confirmed Admin Check
 *
 * Server-side single source of truth for post management permissions.
 * Admin privileges require ALL THREE conditions:
 *   1. user.emailVerified === true
 *   2. user.role === "admin" (Better Auth DB role, protected by input: false)
 *   3. user.email matches the server-side admin allowlist (ADMIN_EMAILS or default)
 *
 * Regular post authors retain ownership control over their own posts.
 */

export const DEFAULT_ADMIN_EMAILS = [
  "amaraemenike15@gmail.com",
  "kingkatartismos@gmail.com",
] as const;

export const USER_ID_REGEX = /^[A-Za-z0-9_-]{1,128}$/;

export interface PermissionUser {
  id: string;
  email?: string | null;
  emailVerified?: boolean | null;
  role?: string | null;
}

export function getAdminEmails(): Set<string> {
  const configured = process.env.ADMIN_EMAILS;
  if (configured) {
    const parsed = configured
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean);
    if (parsed.length > 0) {
      return new Set(parsed);
    }
  }
  return new Set(DEFAULT_ADMIN_EMAILS.map((email) => email.toLowerCase()));
}

export function isAdminUser(
  user?: {
    email?: string | null;
    emailVerified?: boolean | null;
    role?: string | null;
  } | null,
): boolean {
  if (!user || !user.emailVerified || user.role !== "admin") return false;
  const email = user.email?.trim().toLowerCase();
  if (!email) return false;
  return getAdminEmails().has(email);
}

export function canManagePost(
  user?: PermissionUser | null,
  post?: { userId?: string | null } | null,
): boolean {
  if (!user || !post) return false;
  if (isAdminUser(user)) return true;
  return Boolean(post.userId) && post.userId === user.id;
}

/**
 * Independent authorization check for deleting a Cloudinary image asset.
 * Only assets inside `blog-posts/` may be deleted, and non-admins may only
 * delete assets scoped to their server-signed `blog-posts/<user.id>/` folder.
 */
export function canDeleteCloudinaryAsset(
  user?: PermissionUser | null,
  publicId?: string | null,
): boolean {
  if (!user || !publicId) return false;
  if (publicId.includes("..") || publicId.includes("\\")) return false;
  if (!publicId.startsWith("blog-posts/")) return false;
  if (isAdminUser(user)) return true;
  if (!USER_ID_REGEX.test(user.id)) return false;
  return publicId.startsWith(`blog-posts/${user.id}/`);
}
