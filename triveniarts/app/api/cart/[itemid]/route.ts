import { NextRequest, NextResponse } from "next/server"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import {
  removeCartItemCached,
  updateCartItemQuantityCached,
} from "@/app/lib/cache/cart.cache"
import { updateCartItemSchema } from "@/app/lib/zod"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { itemId } = await params
    const body = await request.json()

    const { quantity } = updateCartItemSchema.parse({
      cartItemId: itemId,
      ...body,
    })
    const item = await updateCartItemQuantityCached(userId, itemId, quantity)

    return NextResponse.json(item)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const userId = await requireUserId()
    const { itemId } = await params

    await removeCartItemCached(userId, itemId)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}
