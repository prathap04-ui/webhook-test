import { redis } from "@/app/lib/cache/redis"
import { cacheKeys, TTL } from "./client"
import {
  getOrCreateCart as dbGetOrCreateCart,
  addToCart as dbAddToCart,
  updateCartItemQuantity as dbUpdateCartItemQuantity,
  removeCartItem as dbRemoveCartItem,
  clearCart as dbClearCart,
} from "@/app/lib/db/actions/cart.actions"
import type { AddToCartInput } from "@/app/lib/zod"

// Cart is user-specific and mutated constantly, so every write invalidates
// (rather than updates in place) — simpler and cheap since the read-through
// fetch on next view is a single indexed query.

export async function getCachedCart(userId: string) {
  const key = cacheKeys.cart(userId)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const cart = await dbGetOrCreateCart(userId)
  await redis.set(key, JSON.stringify(cart), "EX", TTL.CART)
  return cart
}

export async function addToCartCached(userId: string, input: AddToCartInput) {
  const result = await dbAddToCart(userId, input)
  await redis.del(cacheKeys.cart(userId))
  return result
}

export async function updateCartItemQuantityCached(
  userId: string,
  cartItemId: string,
  quantity: number
) {
  const result = await dbUpdateCartItemQuantity(userId, cartItemId, quantity)
  await redis.del(cacheKeys.cart(userId))
  return result
}

export async function removeCartItemCached(userId: string, cartItemId: string) {
  const result = await dbRemoveCartItem(userId, cartItemId)
  await redis.del(cacheKeys.cart(userId))
  return result
}

export async function clearCartCached(userId: string) {
  const result = await dbClearCart(userId)
  await redis.del(cacheKeys.cart(userId))
  return result
}
