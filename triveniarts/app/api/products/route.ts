import { handleApiError } from "@/app/lib/apiError";
import { getCachedProductList } from "@/app/lib/cache/product.cache";
import { ProductListParams } from "@/app/lib/db/actions/product.actions";
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams

    const params: ProductListParams = {
      categorySlug: sp.get("category") ?? undefined,
      search: sp.get("search") ?? undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      materialType: sp.get("materialType") ?? undefined,
      sortBy: (sp.get("sortBy") as ProductListParams["sortBy"]) ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      pageSize: sp.get("pageSize") ? Number(sp.get("pageSize")) : undefined,
    }

    const result = await getCachedProductList(params)
    return NextResponse.json(result)
  } catch (error) {
    return handleApiError(error)
  }
}