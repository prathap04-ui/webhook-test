import { redis } from "@/app/lib/cache/redis"
import { cacheKeys, TTL } from "./client"
import {
  getDiscountByCode as dbGetDiscountByCode,
  createDiscount as dbCreateDiscount,
  updateDiscount as dbUpdateDiscount,
  deactivateDiscount as dbDeactivateDiscount,
} from "@/app/lib/db/actions/discount.actions"

export async function getCachedDiscountByCode(code: string) {
  const key = cacheKeys.discount(code)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const discount = await dbGetDiscountByCode(code)
  // Cache misses too (short TTL) so repeated invalid-code guesses during
  // checkout don't hammer the DB.
  await redis.set(
    key,
    JSON.stringify(discount),
    "EX",
    discount ? TTL.DISCOUNT : 30
  )
  return discount
}

export async function createDiscountCached(input: unknown) {
  return dbCreateDiscount(input)
  // No cache to invalidate — a brand new code has no stale entry yet.
}

export async function updateDiscountCached(
  discountId: string,
  code: string,
  input: unknown
) {
  const result = await dbUpdateDiscount(discountId, input)
  await invalidateDiscountCache(code)
  // If the update changed the code itself, also clear the new code's key.
  await invalidateDiscountCache(result.code)
  return result
}

export async function deactivateDiscountCached(
  discountId: string,
  code: string
) {
  const result = await dbDeactivateDiscount(discountId)
  await invalidateDiscountCache(code)
  return result
}

export async function invalidateDiscountCache(code: string) {
  await redis.del(cacheKeys.discount(code))
}
