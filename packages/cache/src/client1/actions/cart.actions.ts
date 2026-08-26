import { RedisClient } from "@/lib/redis-client";
import { CacheKeys, CACHE_TTL } from "../lib/cache-keys";
import {
  addToCart,
  clearCart,
  getCart,
  removeFromCart,
  updateCartItemQuantity,
} from "@client1/db";

/**
 * Cart data changes on nearly every read-adjacent action, so the
 * value of caching it is smaller than catalog data — but it still
 * helps under bursty repeat reads (e.g. a cart drawer that re-fetches
 * on every route change). Short TTL, and every mutation invalidates
 * immediately rather than trying to patch the cached value in place —
 * patching risks the cache drifting from the DB if two mutations race.
 */

export async function getCartCached(cache: RedisClient, userId: string) {
  const key = CacheKeys.cart(userId);

  const cached = await cache.getJSON(key);
  if (cached) return cached;

  const cart = await getCart(userId);
  await cache.setJSON(key, cart, CACHE_TTL.CART);

  return cart;
}

export async function addToCartCached(
  cache: RedisClient,
  userId: string,
  input: unknown,
) {
  const cart = await addToCart(userId, input);
  await cache.del(CacheKeys.cart(userId));
  return cart;
}

export async function updateCartItemQuantityCached(
  cache: RedisClient,
  userId: string,
  productId: string,
  quantity: number,
) {
  const cart = await updateCartItemQuantity(userId, productId, quantity);
  await cache.del(CacheKeys.cart(userId));
  return cart;
}

export async function removeFromCartCached(
  cache: RedisClient,
  userId: string,
  productId: string,
) {
  const cart = await removeFromCart(userId, productId);
  await cache.del(CacheKeys.cart(userId));
  return cart;
}

export async function clearCartCached(cache: RedisClient, userId: string) {
  const cart = await clearCart(userId);
  await cache.del(CacheKeys.cart(userId));
  return cart;
}
