import { RedisClient } from "@/lib/redis-client";
import { CacheKeys, CACHE_TTL } from "../lib/cache-keys";
import {
  createProduct,
  deleteAllProducts,
  deleteProduct,
  getAllProducts,
  getProduct,
  updateProduct,
} from "@client1/db";
import type { Product, ProductCreate } from "@paprflare/core/client1";

/**
 * Cache-aside wrappers around packages/db/actions/product.ts.
 * Reads: check cache -> on miss, hit DB, populate cache, return.
 * Writes: perform DB write first, then invalidate the affected keys.
 * Never cache before the DB write is confirmed — a failed write
 * must never leave a stale/incorrect cache entry behind.
 */

export async function getAllProductsCached(
  cache: RedisClient,
): Promise<Product[]> {
  const key = CacheKeys.allProducts();

  const cached = await cache.getJSON<Product[]>(key);
  if (cached) return cached;

  const products = await getAllProducts();
  await cache.setJSON(key, products, CACHE_TTL.CATALOG);

  return products;
}

export async function getProductCached(
  cache: RedisClient,
  id: string,
): Promise<Product> {
  const key = CacheKeys.product(id);

  const cached = await cache.getJSON<Product>(key);
  if (cached) return cached;

  const product = await getProduct(id);
  await cache.setJSON(key, product, CACHE_TTL.CATALOG);

  return product;
}

export async function createProductCached(
  cache: RedisClient,
  data: ProductCreate,
): Promise<Product> {
  const product = await createProduct(data);

  // invalidate list-level caches — the new product isn't in them yet
  await cache.del(CacheKeys.allProducts());

  return product;
}

export async function updateProductCached(
  cache: RedisClient,
  id: string,
  data: ProductCreate,
): Promise<Product> {
  const product = await updateProduct(id, data);

  await Promise.all([
    cache.del(CacheKeys.product(id)),
    cache.del(CacheKeys.productBySlug(product.slug)),
    cache.del(CacheKeys.allProducts()),
  ]);

  return product;
}

export async function deleteProductCached(
  cache: RedisClient,
  id: string,
): Promise<void> {
  // fetch first so we know the slug to invalidate — do this before
  // delete, since after deletion the product can no longer be looked up
  const existing = await getProduct(id).catch(() => null);

  await deleteProduct(id);

  await Promise.all([
    cache.del(CacheKeys.product(id)),
    existing
      ? cache.del(CacheKeys.productBySlug(existing.slug))
      : Promise.resolve(),
    cache.del(CacheKeys.allProducts()),
  ]);
}

export async function deleteAllProductsCached(
  cache: RedisClient,
): Promise<void> {
  await deleteAllProducts();
  await cache.delByPattern(`product*`);
  await cache.delByPattern(`products:*`);
}
