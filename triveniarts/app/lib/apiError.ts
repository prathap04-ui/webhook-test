import { NextResponse } from "next/server"
import { ZodError } from "zod"
import { UnauthorizedError } from "./auth/helpers";

/**
 * Normalizes thrown errors from action functions into consistent HTTP
 * responses. Every route's catch block should call this instead of
 * hand-rolling status codes.
 */
export function handleApiError(error: unknown) {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      { error: "Validation failed", issues: error.issues },
      { status: 400 }
    )
  }

  if (error instanceof Error) {
    // Domain errors thrown intentionally from actions/*.ts (e.g. "Insufficient
    // stock for X", "Cart item not found") are safe to surface as 400s.
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  console.error("Unhandled API error:", error)
  return NextResponse.json({ error: "Internal server error" }, { status: 500 })
}