import { redis } from "@/app/lib/cache/redis"
import { cacheKeys, TTL } from "./client"
import {
  getWishlistByUserId as dbGetWishlistByUserId,
  addToWishlist as dbAddToWishlist,
  removeFromWishlist as dbRemoveFromWishlist,
  toggleWishlist as dbToggleWishlist,
} from "@/app/lib/db/actions/wishlist.actions"
import type { AddToWishlistInput } from "@/app/lib/zod"

export async function getCachedWishlist(userId: string) {
  const key = cacheKeys.wishlist(userId)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const wishlist = await dbGetWishlistByUserId(userId)
  await redis.set(key, JSON.stringify(wishlist), "EX", TTL.WISHLIST)
  return wishlist
}

export async function addToWishlistCached(
  userId: string,
  input: AddToWishlistInput
) {
  const result = await dbAddToWishlist(userId, input)
  await invalidateWishlistCache(userId)
  return result
}

export async function removeFromWishlistCached(
  userId: string,
  productId: string
) {
  const result = await dbRemoveFromWishlist(userId, productId)
  await invalidateWishlistCache(userId)
  return result
}

export async function toggleWishlistCached(userId: string, productId: string) {
  const result = await dbToggleWishlist(userId, productId)
  await invalidateWishlistCache(userId)
  return result
}

export async function invalidateWishlistCache(userId: string) {
  await redis.del(cacheKeys.wishlist(userId))
}
