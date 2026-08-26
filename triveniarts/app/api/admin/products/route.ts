import { requireAdmin } from "@/app/lib/adminhelper"
import { handleApiError } from "@/app/lib/apiError"
import { requireUserId } from "@/app/lib/auth/helpers"
import {
  listProductsAdmin,
  createProduct,
} from "@/app/lib/db/actions/product.actions"
import { invalidateProductListCache } from "@/app/lib/cache/product.cache"
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
/*     const userId = await requireUserId()
    await requireAdmin(userId) */

    const sp = request.nextUrl.searchParams
    const result = await listProductsAdmin({
      search: sp.get("search") ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
    })

    return NextResponse.json(result)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await requireUserId()
    await requireAdmin(userId)

    const body = await request.json()
    const product = await createProduct(body)

    await invalidateProductListCache()

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    return handleApiError(error)
  }
}
