import { NextRequest, NextResponse } from "next/server"
import { requireUserId } from "@/app/lib/auth/helpers"
import {
  createOrder,
  getOrdersByUserId,
} from "@/app/lib/db/actions/order.actions"
import { clearCartCached } from "@/app/lib/cache/cart.cache"
import { handleApiError } from "@/app/lib/apiError"

export async function GET(request: NextRequest) {
  try {
    const userId = await requireUserId()
    const sp = request.nextUrl.searchParams

    const page = sp.get("page") ? Number(sp.get("page")) : 1
    const pageSize = sp.get("pageSize") ? Number(sp.get("pageSize")) : 10

    const result = await getOrdersByUserId(userId, page, pageSize)
    return NextResponse.json(result)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId()
    const body = await request.json()

    const order = await createOrder(userId, body)

    // createOrder already clears cart rows in the DB transaction; this just
    // drops the stale cached copy so the next GET /api/cart reflects it.
    await clearCartCached(userId)

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
