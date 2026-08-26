"use server"

import { prisma } from "@/app/lib/db/prisma"
import { createReviewSchema, type CreateReviewInput } from "@/app/lib/zod"
import { z } from "zod"

// ============================================================================
// READ
// ============================================================================

export async function getReviewsByProductId(productId: string, page = 1, pageSize = 20) {
  const [items, total, aggregate] = await Promise.all([
    prisma.review.findMany({
      where: { productId },
      include: { user: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.review.count({ where: { productId } }),
    prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
    }),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
    averageRating: aggregate._avg.rating ?? 0,
  }
}

// ============================================================================
// WRITE
// ============================================================================

const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().max(150).optional().nullable(),
  comment: z.string().max(3000).optional().nullable(),
})

/**
 * Creates a review. Marks isVerifiedPurchase automatically by checking
 * whether the user has a delivered order containing this product — never
 * trusts a client-sent flag for this.
 */
export async function createReview(userId: string, input: CreateReviewInput) {
  const data = createReviewSchema.parse(input)

  const existing = await prisma.review.findUnique({
    where: { productId_userId: { productId: data.productId, userId } },
  })
  if (existing) throw new Error("You have already reviewed this product")

  const verifiedPurchase = await prisma.orderItem.findFirst({
    where: {
      productId: data.productId,
      order: { userId, status: "DELIVERED" },
    },
  })

  return prisma.review.create({
    data: { ...data, userId, isVerifiedPurchase: verifiedPurchase !== null },
    include: { product: { select: { id: true, slug: true } } },
  })
}

export async function updateReview(userId: string, reviewId: string, input: unknown) {
  const data = updateReviewSchema.parse(input)

  const existing = await prisma.review.findFirst({ where: { id: reviewId, userId } })
  if (!existing) throw new Error("Review not found")

  return prisma.review.update({
    where: { id: reviewId },
    data,
    include: { product: { select: { id: true, slug: true } } },
  })
}

export async function deleteReview(userId: string, reviewId: string) {
  const existing = await prisma.review.findFirst({
    where: { id: reviewId, userId },
    include: { product: { select: { id: true, slug: true } } },
  })
  if (!existing) throw new Error("Review not found")

  await prisma.review.delete({ where: { id: reviewId } })

  return existing
}