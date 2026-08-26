import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateProductListCache } from "@/app/lib/cache/product.cache"
import { cancelOrder } from "@/app/lib/db/actions/order.actions"
import { NextResponse } from "next/server"

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { orderId } = await params

    const order = await cancelOrder(orderId, userId)

    // Cancelling restocks products, so any cached "in stock" listings are
    // now stale.
    await invalidateProductListCache()

    return NextResponse.json(order)
  } catch (error) {
    return handleApiError(error)
  }
}
