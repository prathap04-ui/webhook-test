import useSWR, { mutate } from "swr"
import type { Product } from "@/app/lib/zod"

async function postJson<T>(
  url: string,
  body: unknown,
  method: "POST" | "PATCH" = "POST"
): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}))
    throw new Error(errBody.error || `Request failed: ${res.status}`)
  }
  return res.json()
}

/** Fetches the admin product catalogue (includes inactive products). */
export function useAdminProducts(search: string) {
  const params = new URLSearchParams()
  if (search) params.set("search", search)
  const query = params.toString()

  return useSWR<{
    items: Product[]
    total: number
    page: number
    pageSize: number
    totalPages: number
  }>(`/api/admin/products${query ? `?${query}` : ""}`)
}

/** Fetches a single product by id — used to pre-fill the editor in edit mode. */
export function useAdminProduct(productId: string | null) {
  return useSWR<Product>(productId ? `/api/admin/products/${productId}` : null)
}

export type ProductFormPayload = {
  slug: string
  name: string
  detail: string
  description: string
  price: number
  oldPrice?: number | null
  tag: string
  sku: string
  materialType: string
  heightInches: number
  weightKg: number
  images: string[]
  hsnCode: string
  gstRate: number
}

export async function createProductRequest(payload: ProductFormPayload) {
  const product = await postJson<Product>(
    "/api/admin/products",
    payload,
    "POST"
  )
  // Revalidate the admin product list so the new item shows up without a
  // manual refresh.
  await mutate(
    (key) => typeof key === "string" && key.startsWith("/api/admin/products")
  )
  return product
}

export async function updateProductRequest(
  productId: string,
  payload: Partial<ProductFormPayload>
) {
  const product = await postJson<Product>(
    `/api/admin/products/${productId}`,
    payload,
    "PATCH"
  )
  await mutate(`/api/admin/products/${productId}`)
  await mutate(
    (key) => typeof key === "string" && key.startsWith("/api/admin/products")
  )
  return product
}

/** Uploads image files to /api/admin/upload, returns their public URLs. */
export async function uploadProductImages(files: File[]): Promise<string[]> {
  const formData = new FormData()
  files.forEach((file) => formData.append("files", file))

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || "Upload failed")
  }
  const data = await res.json()
  return data.urls as string[]
}

/** Soft-deletes (deactivates) a product via DELETE /api/admin/products/[id]. */
export async function deleteProductRequest(productId: string) {
  const res = await fetch(`/api/admin/products/${productId}`, {
    method: "DELETE",
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Request failed: ${res.status}`)
  }
  await mutate(
    (key) => typeof key === "string" && key.startsWith("/api/admin/products")
  )
  return res.json()
}

export type AdminDashboardStats = {
  todaySales: number // paise
  todayOrders: number
  lowStockCount: number
  conversion: { rate: number; sessionCount: number; orderCount: number } | null
}

/** Fetches the admin dashboard stat cards (sales, orders, low stock, conversion). */
export function useAdminDashboardStats() {
  return useSWR<AdminDashboardStats>("/api/admin/stats", {
    // Stats don't need to be second-fresh — refresh on an interval instead
    // of on every focus/reconnect to avoid hammering the aggregate queries.
    refreshInterval: 60_000,
  })
}
