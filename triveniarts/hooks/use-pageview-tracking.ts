"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

const SESSION_KEY = "triveni_session_id"

function getOrCreateSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, id)
  }
  return id
}

/**
 * Fires a fire-and-forget POST /api/track on every route change, so the
 * admin dashboard's conversion rate has real session data to compute
 * against. Mount once near the root layout.
 */
export function usePageViewTracking() {
  const pathname = usePathname()

  useEffect(() => {
    if (typeof window === "undefined") return

    const sessionId = getOrCreateSessionId()

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, path: pathname }),
      // Don't let tracking failures show up as unhandled rejections or
      // block navigation — this is best-effort telemetry, not a UX
      // requirement, so we log and move on if it fails.
      keepalive: true,
    }).catch((err) => console.error("[track] page view failed:", err))
  }, [pathname])
}
