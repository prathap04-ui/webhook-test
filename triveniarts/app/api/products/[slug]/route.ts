import { handleApiError } from "@/app/lib/apiError";
import { getCachedProductBySlug } from "@/app/lib/cache/product.cache";
import { NextResponse } from "next/server"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const product = await getCachedProductBySlug(slug)

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    return NextResponse.json(product)
  } catch (error) {
    return handleApiError(error)
  }
}
