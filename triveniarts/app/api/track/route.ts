import { handleApiError } from "@/app/lib/apiError"
import { getSession } from "@/app/lib/auth/helpers"
import { trackPageView } from "@/app/lib/db/actions/pageview.actions"
import { NextRequest, NextResponse } from "next/server"

/**
 * Fire-and-forget page view tracking, called from the storefront on route
 * change. No auth required — anonymous visitors are tracked by sessionId
 * (a client-generated id), same as any basic analytics beacon.
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    const body = await request.json()

    await trackPageView(session?.user?.id ?? null, body)

    return NextResponse.json({ success: true }, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
