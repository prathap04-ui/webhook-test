import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateProductCache } from "@/app/lib/cache/product.cache"
import { deleteReview, updateReview } from "@/app/lib/db/actions/review.actions"
import { NextRequest, NextResponse } from "next/server"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { reviewId } = await params
    const body = await request.json()

    // updateReview should internally verify the review belongs to userId
    // before writing, and return the product (or productId) so we know what
    // to invalidate.
    const review = await updateReview(userId, reviewId, body)
    await invalidateProductCache(review.product.slug, review.productId)

    return NextResponse.json(review)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ reviewId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { reviewId } = await params

    const deleted = await deleteReview(userId, reviewId)
    await invalidateProductCache(deleted.product.slug, deleted.productId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
