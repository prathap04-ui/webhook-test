import { redis } from "@/app/lib/cache/redis"
import { cacheKeys, TTL } from "./client"
import {
  getReviewsByProductId as dbGetReviewsByProductId,
  createReview as dbCreateReview,
  updateReview as dbUpdateReview,
  deleteReview as dbDeleteReview,
} from "@/app/lib/db/actions/review.actions"
import type { CreateReviewInput } from "@/app/lib/zod"

export async function getCachedReviewsByProductId(
  productId: string,
  page = 1,
  pageSize = 20
) {
  // Only cache the first page — deep pagination on reviews is rare and not
  // worth a cache key per page combination.
  if (page !== 1) return dbGetReviewsByProductId(productId, page, pageSize)

  const key = cacheKeys.reviewsByProduct(productId)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const result = await dbGetReviewsByProductId(productId, page, pageSize)
  await redis.set(key, JSON.stringify(result), "EX", TTL.REVIEW)
  return result
}

export async function createReviewCached(
  userId: string,
  input: CreateReviewInput
) {
  const result = await dbCreateReview(userId, input)
  await invalidateReviewCache(result.productId)
  return result
}

export async function updateReviewCached(
  userId: string,
  reviewId: string,
  input: unknown
) {
  const result = await dbUpdateReview(userId, reviewId, input)
  await invalidateReviewCache(result.productId)
  return result
}

export async function deleteReviewCached(userId: string, reviewId: string) {
  const result = await dbDeleteReview(userId, reviewId)
  await invalidateReviewCache(result.productId)
  return result
}

export async function invalidateReviewCache(productId: string) {
  await redis.del(cacheKeys.reviewsByProduct(productId))
}
