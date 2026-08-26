import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateWishlistCache } from "@/app/lib/cache/wishlist.cache"
import { removeFromWishlist } from "@/app/lib/db/actions/wishlist.actions"
import { NextRequest, NextResponse } from "next/server"

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { productId } = await params

    await removeFromWishlist(userId, productId)
    await invalidateWishlistCache(userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
