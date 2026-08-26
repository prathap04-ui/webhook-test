// ============================================================
// TTLs (seconds)
// ============================================================

export const CACHE_TTL = {
  CATALOG: 60 * 60, // 1 hour — products, artisans (change rarely)
  CART: 60 * 5, // 5 minutes — cart, wishlist (change often)
} as const;

// ============================================================
// CACHE KEYS — single source of truth so invalidation and
// population never drift out of sync with each other
// ============================================================

export const CacheKeys = {
  product: (id: string) => `product:${id}`,
  productBySlug: (slug: string) => `product:slug:${slug}`,
  allProducts: () => `products:all`,
  productsByCategory: (category: string) => `products:category:${category}`,

  artisan: (id: string) => `artisan:${id}`,
  artisanBySlug: (slug: string) => `artisan:slug:${slug}`,
  allArtisans: () => `artisans:all`,

  cart: (userId: string) => `cart:${userId}`,
  wishlist: (userId: string) => `wishlist:${userId}`,

  order: (orderId: string) => `order:${orderId}`,
  userOrders: (userId: string) => `orders:user:${userId}`,
} as const;

// wildcard patterns for bulk invalidation (used with delByPattern)
export const CachePatterns = {
  allProductKeys: () => `product*`,
  allArtisanKeys: () => `artisan*`,
  userCart: (userId: string) => `cart:${userId}`,
  userWishlist: (userId: string) => `wishlist:${userId}`,
  userOrders: (userId: string) => `orders:user:${userId}*`,
} as const;