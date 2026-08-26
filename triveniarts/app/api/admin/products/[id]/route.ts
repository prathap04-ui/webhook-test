import { requireAdmin } from "@/app/lib/adminhelper"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import { invalidateProductCache } from "@/app/lib/cache/product.cache"
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/app/lib/db/actions/product.actions"
import { NextRequest, NextResponse } from "next/server"

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const { id } = await params
    const product = await getProductById(id)

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
/*     const userId = await requireUserId()
    await requireAdmin(userId)
 */
    const { id } = await params
    const body = await request.json()
    const product = await updateProduct(id, body)

    await invalidateProductCache(product.slug, product.id)

    return NextResponse.json(product)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const { id } = await params
    const existing = await getProductById(id)
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    await deleteProduct(id)
    await invalidateProductCache(existing.slug, existing.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleApiError(error)
  }
}

