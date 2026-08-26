import { requireAdmin } from "@/app/lib/adminhelper"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { getAdminDashboardStats } from "@/app/lib/db/actions/analytics.actions"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const stats = await getAdminDashboardStats()
    return NextResponse.json(stats)
  } catch (error) {
    return handleApiError(error)
  }
}
