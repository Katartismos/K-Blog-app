/**
 * Centralized Post Authorization & Admin Allowlist
 *
 * Server-side single source of truth for post management permissions.
 * Admin privileges are strictly restricted to the configured email allowlist
 * (defaulting to the two designated site administrators), ignoring DB roles.
 */

export const DEFAULT_ADMIN_EMAILS = [
  "amaraemenike15@gmail.com",
  "kingkatartismos@gmail.com",
] as const;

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

export function isAdminUser(user?: { email?: string | null } | null): boolean {
  const email = user?.email?.trim().toLowerCase();
  if (!email) return false;
  return getAdminEmails().has(email);
}

export function canManagePost(
  user?: { id: string; email?: string | null } | null,
  post?: { userId?: string | null } | null,
): boolean {
  if (!user || !post) return false;
  if (isAdminUser(user)) return true;
  return Boolean(post.userId) && post.userId === user.id;
}
