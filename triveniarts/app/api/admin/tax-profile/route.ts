import { requireAdmin } from "@/app/lib/adminhelper"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import {
  getActiveTaxProfile,
  setTaxProfile,
} from "@/app/lib/db/actions/taxprofile.actions"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const profile = await getActiveTaxProfile()
    return NextResponse.json(profile)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PUT(request: NextRequest) {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const body = await request.json()
    const profile = await setTaxProfile(body)

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
