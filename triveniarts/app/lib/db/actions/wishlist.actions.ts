"use server"

import { prisma } from "@/app/lib/db/prisma"
import {
  addToWishlistSchema,
  type AddToWishlistInput,
} from "@/app/lib/zod"

// ============================================================================
// READ
// ============================================================================

export async function getWishlistByUserId(userId: string) {
  return prisma.wishlistItem.findMany({
    where: { userId },
    include: {
      product: {
        select: {
          id: true,
          slug: true,
          name: true,
          price: true,
          oldPrice: true,
          images: true,
          stock: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  })
}

export async function isProductWishlisted(userId: string, productId: string) {
  const item = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  })
  return item !== null
}

// ============================================================================
// WRITE
// ============================================================================

export async function addToWishlist(userId: string, input: AddToWishlistInput) {
  const { productId } = addToWishlistSchema.parse(input)

  // Idempotent — adding an already-wishlisted product just returns the
  // existing row instead of throwing on the unique constraint.
  return prisma.wishlistItem.upsert({
    where: { userId_productId: { userId, productId } },
    create: { userId, productId },
    update: {},
  })
}

export async function removeFromWishlist(userId: string, productId: string) {
  await prisma.wishlistItem.deleteMany({
    where: { userId, productId },
  })
  return { success: true }
}

export async function toggleWishlist(userId: string, productId: string) {
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  })

  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } })
    return { wishlisted: false }
  }

  await prisma.wishlistItem.create({ data: { userId, productId } })
  return { wishlisted: true }
}
