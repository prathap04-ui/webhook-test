import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import {
  getCachedWishlist,
  invalidateWishlistCache,
} from "@/app/lib/cache/wishlist.cache"
import { addToWishlist } from "@/app/lib/db/actions/wishlist.actions"
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const userId = await requireUserId()
    const wishlist = await getCachedWishlist(userId)
    return NextResponse.json(wishlist)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId()
    const body = await request.json()

    const item = await addToWishlist(userId, body)
    await invalidateWishlistCache(userId)

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
