import { prisma } from "@/lib/prisma";
import { isAdminRole } from "@/lib/roles";

/**
 * Server-side admin check. Reads the role from the database instead of the
 * session token, so revoked or removed accounts lose access immediately.
 * Fails closed when the database cannot be reached.
 */
export async function hasAdminAccess(userId?: string | null): Promise<boolean> {
  if (!userId) return false;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    return isAdminRole(user?.role);
  } catch (error) {
    console.error("Admin role check failed:", error);
    return false;
  }
}
