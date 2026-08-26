import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateProductCache } from "@/app/lib/cache/product.cache"
import { getProductBySlug } from "@/app/lib/db/actions/product.actions"
import {
  createReview,
  getReviewsByProductId,
} from "@/app/lib/db/actions/review.actions"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const product = await getProductBySlug(slug)
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const reviews = await getReviewsByProductId(product.id)
    return NextResponse.json(reviews)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const userId = await requireUserId()
    const { slug } = await params

    const product = await getProductBySlug(slug)
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const body = await request.json()
    const review = await createReview(userId, {
      ...body,
      productId: product.id,
    })

    // Product detail responses include recent reviews, so bust that cache too.
    await invalidateProductCache(product.slug, product.id)

    return NextResponse.json(review, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
