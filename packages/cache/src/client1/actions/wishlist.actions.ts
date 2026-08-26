import { RedisClient } from "@/lib/redis-client";
import { CacheKeys, CACHE_TTL } from "../lib/cache-keys";
import {
  addToWishlist,
  getWishlist,
  moveWishlistItemToCart,
  removeFromWishlist,
} from "@client1/db";

export async function getWishlistCached(cache: RedisClient, userId: string) {
  const key = CacheKeys.wishlist(userId);

  const cached = await cache.getJSON(key);
  if (cached) return cached;

  const wishlist = await getWishlist(userId);
  await cache.setJSON(key, wishlist, CACHE_TTL.CART);

  return wishlist;
}

export async function addToWishlistCached(
  cache: RedisClient,
  userId: string,
  input: unknown,
) {
  const wishlist = await addToWishlist(userId, input);
  await cache.del(CacheKeys.wishlist(userId));
  return wishlist;
}

export async function removeFromWishlistCached(
  cache: RedisClient,
  userId: string,
  productId: string,
) {
  const wishlist = await removeFromWishlist(userId, productId);
  await cache.del(CacheKeys.wishlist(userId));
  return wishlist;
}

export async function moveWishlistItemToCartCached(
  cache: RedisClient,
  userId: string,
  productId: string,
) {
  const wishlist = await moveWishlistItemToCart(userId, productId);

  // this action touches both the wishlist AND the cart — invalidate both
  await Promise.all([
    cache.del(CacheKeys.wishlist(userId)),
    cache.del(CacheKeys.cart(userId)),
  ]);

  return wishlist;
}
