import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { getOrderById } from "@/app/lib/db/actions/order.actions"
import { NextResponse } from "next/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { orderId } = await params

    const order = await getOrderById(orderId)

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }
    // Ownership check — orders are fetched by id with no userId filter at the
    // DB layer, so enforce it here before returning anything.
    if (order.userId !== userId) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    return NextResponse.json(order)
  } catch (error) {
    return handleApiError(error)
  }
}
