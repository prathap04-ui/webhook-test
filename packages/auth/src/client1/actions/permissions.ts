import { createAPIError } from "@paprflare/core";
import type { Role } from "@/client1/lib/auth";

/**
 * Framework-agnostic permission checks. Callers (Next.js server actions,
 * route handlers, background jobs) resolve the session themselves via
 * auth.api.getSession(), then pass the resulting user into these guards.
 * Keeping these here (not in packages/db) means db actions stay pure
 * data operations with no auth concerns baked in.
 */

export type AuthUser = {
  id: string;
  role: string;
  artisanProfileId?: string | null;
};

export function requireRole(user: AuthUser, allowed: Role[]) {
  if (!allowed.includes(user.role as Role)) {
    throw createAPIError(
      "FORBIDDEN",
      `This action requires one of the following roles: ${allowed.join(", ")}`,
    );
  }
}

export function requireAdmin(user: AuthUser) {
  requireRole(user, ["admin"]);
}

/**
 * For artisan-scoped actions: admins can act on any artisan/product,
 * but artisans may only act on their own profile/products.
 * Pass the artisanId the action targets (e.g. product.artisanId).
 */
export function requireArtisanOwnershipOrAdmin(
  user: AuthUser,
  targetArtisanId: string | null | undefined,
) {
  if (user.role === "admin") return;

  if (user.role !== "artisan") {
    throw createAPIError(
      "FORBIDDEN",
      "This action requires an artisan or admin account",
    );
  }

  if (!user.artisanProfileId || user.artisanProfileId !== targetArtisanId) {
    throw createAPIError(
      "FORBIDDEN",
      "You can only manage your own artisan profile and products",
    );
  }
}
