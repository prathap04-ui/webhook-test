import { handleApiError } from "@/app/lib/apiError";
import { requireUserId } from "@/app/lib/auth/helpers";
import { addToCartCached, getCachedCart } from "@/app/lib/cache/cart.cache";
import { NextRequest, NextResponse } from "next/server"

export async function GET() {
  try {
    const userId = await requireUserId()
    const cart = await getCachedCart(userId)
    return NextResponse.json(cart)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId()
    const body = await request.json()

    const item = await addToCartCached(userId, body)

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
