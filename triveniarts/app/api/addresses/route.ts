import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { getCachedAddressesByUserId, invalidateAddressCache } from "@/app/lib/cache/address.cache"
import { createAddress } from "@/app/lib/db/actions/address.actions"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const userId = await requireUserId()
    const addresses = await getCachedAddressesByUserId(userId)
    return NextResponse.json(addresses)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId()
    const body = await request.json()

    const address = await createAddress(userId, body)
    await invalidateAddressCache(userId)

    return NextResponse.json(address, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
