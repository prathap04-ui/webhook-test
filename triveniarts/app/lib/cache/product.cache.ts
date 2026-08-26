// ============================================================================
// READ-THROUGH CACHE
// ============================================================================

import { cacheKeys, hashParams, TTL } from "./client"
import { redis } from "./redis"
import {
  getProductBySlug as dbGetProductBySlug,
  getProductById as dbGetProductById,
  listProducts as dbListProducts,
  type ProductListParams,
} from "@/app/lib/db/actions/product.actions"

export async function getCachedProductBySlug(slug: string) {
  const key = cacheKeys.product(slug)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const product = await dbGetProductBySlug(slug)
  if (product) {
    await redis.set(key, JSON.stringify(product), "EX", TTL.PRODUCT)
  }
  return product
}

export async function getCachedProductById(id: string) {
  const key = cacheKeys.productById(id)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const product = await dbGetProductById(id)
  if (product) {
    await redis.set(key, JSON.stringify(product), "EX", TTL.PRODUCT)
  }
  return product
}

export async function getCachedProductList(params: ProductListParams = {}) {
  const key = cacheKeys.productList(hashParams(params))
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const result = await dbListProducts(params)
  await redis.set(key, JSON.stringify(result), "EX", TTL.PRODUCT_LIST)
  return result
}

// ============================================================================
// INVALIDATION
// ============================================================================

/**
 * Call after any create/update/delete/stock-change on a product. Clears the
 * single-product entries and every cached listing page, since we can't know
 * which filtered/sorted lists this product appeared in.
 */
export async function invalidateProductCache(slug: string, id: string) {
  await redis.del(cacheKeys.product(slug), cacheKeys.productById(id))
  await invalidateProductListCache()
}

export async function invalidateProductListCache() {
  const keys = await redis.keys("products:list:*")
  if (keys.length > 0) {
    await redis.del(...keys)
  }
}
