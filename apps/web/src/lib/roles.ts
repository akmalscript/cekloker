/**
 * Admin rights come only from `User.role` in the database.
 * Safe to import from client components; it is a UI hint there.
 * Server code must use `hasAdminAccess` from `@/lib/admin-access`.
 */
export function isAdminRole(role?: string | null): boolean {
  return role === "ADMIN" || role === "MODERATOR";
}
