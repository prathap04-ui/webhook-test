// Central place for cache key naming + TTLs so every domain file stays
// consistent and invalidation code can be found in one spot.
//
// Assumes an ioredis client is already exported elsewhere as:
//   import { redis } from "@/lib/redis"
// Adjust the import path in each cache/*.ts file if yours differs.

export const TTL = {
  PRODUCT: 60 * 10, // 10 min — product detail pages
  PRODUCT_LIST: 60 * 5, // 5 min — listing/search pages, churns more
  CATEGORY: 60 * 30, // 30 min — rarely changes
  CART: 60 * 60, // 1 hr — user-specific, invalidated on every mutation anyway
  ORDER: 60 * 15, // 15 min
  DISCOUNT: 60 * 10, // 10 min
  WISHLIST: 60 * 30,
  ADDRESS: 60 * 30, // changes rarely, invalidated on every mutation anyway
  REVIEW: 60 * 10,
} as const

export const cacheKeys = {
  product: (slug: string) => `product:${slug}`,
  productById: (id: string) => `product:id:${id}`,
  productList: (paramsHash: string) => `products:list:${paramsHash}`,
  category: (slug: string) => `category:${slug}`,
  categoryList: () => `categories:all`,
  cart: (userId: string) => `cart:${userId}`,
  order: (orderId: string) => `order:${orderId}`,
  orderList: (userId: string) => `orders:user:${userId}`,
  discount: (code: string) => `discount:${code.toUpperCase()}`,
  wishlist: (userId: string) => `wishlist:${userId}`,
  addressList: (userId: string) => `addresses:${userId}`,
  reviewsByProduct: (productId: string) => `reviews:product:${productId}`,
} as const

/**
 * Deterministic hash for cache keys built from filter/sort/pagination params.
 * Keeps `products:list:*` keys short and stable regardless of key order.
 */
export function hashParams(params: Record<string, unknown>): string {
  const sorted = Object.keys(params)
    .sort()
    .reduce<Record<string, unknown>>((acc, key) => {
      if (params[key] !== undefined) acc[key] = params[key]
      return acc
    }, {})
  return Buffer.from(JSON.stringify(sorted)).toString("base64url")
}