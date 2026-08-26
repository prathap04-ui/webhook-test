import { headers } from "next/headers"
import { auth } from "../auth";

/**
 * Resolves the current session from Better Auth using the incoming request
 * headers (cookie-based). Returns null if unauthenticated.
 */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

/**
 * Convenience guard for routes that require auth. Throws a typed error the
 * route handlers below catch and turn into a 401.
 */
export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized")
    this.name = "UnauthorizedError"
  }
}

export async function requireUserId(): Promise<string> {
  const session = await getSession()
  if (!session?.user?.id) throw new UnauthorizedError()
  return session.user.id
}