import { UnauthorizedError } from "./auth/helpers"
import { prisma } from "./db/prisma"

/**
 * Placeholder role check. Wire this to however your Better Auth User model
 * marks admins (e.g. a `role` field, or a separate AdminUser table). Throws
 * the same UnauthorizedError as auth-helpers so handleApiError returns 401
 * for both "not logged in" and "logged in but not admin".
 */
export async function requireAdmin(userId: string): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true }, // requires a `role` column on User — add via Better Auth's additionalFields
  })

  if (!user || user.role !== "ADMIN") {
    throw new UnauthorizedError()
  }
}
