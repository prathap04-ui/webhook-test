"use server"

import { prisma } from "@/app/lib/db/prisma"
import { z } from "zod"
import { discountTypeEnum } from "@/app/lib/zod"

// ============================================================================
// READ
// ============================================================================

export async function getDiscountByCode(code: string) {
  return prisma.discount.findUnique({
    where: { code: code.toUpperCase() },
  })
}

export async function listActiveDiscounts() {
  const now = new Date()
  return prisma.discount.findMany({
    where: {
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
    },
    orderBy: { createdAt: "desc" },
  })
}

// ============================================================================
// WRITE (admin)
// ============================================================================

const createDiscountSchema = z.object({
  code: z.string().min(3).max(30).toUpperCase(),
  type: discountTypeEnum,
  value: z.number().int().nonnegative(),
  minOrderAmount: z.number().int().nonnegative().optional().nullable(),
  maxUses: z.number().int().positive().optional().nullable(),
  startsAt: z.date().optional().nullable(),
  expiresAt: z.date().optional().nullable(),
  isActive: z.boolean().default(true),
})

export async function createDiscount(input: unknown) {
  const data = createDiscountSchema.parse(input)

  if (data.type === "PERCENTAGE" && data.value > 100) {
    throw new Error("Percentage discount value cannot exceed 100")
  }

  return prisma.discount.create({ data })
}

const updateDiscountSchema = createDiscountSchema.partial()

export async function updateDiscount(discountId: string, input: unknown) {
  const data = updateDiscountSchema.parse(input)
  return prisma.discount.update({ where: { id: discountId }, data })
}

export async function deactivateDiscount(discountId: string) {
  return prisma.discount.update({
    where: { id: discountId },
    data: { isActive: false },
  })
}

/**
 * Full validity check used both by the pre-checkout /discounts/validate
 * endpoint and again inside createOrder's transaction. Kept as one function
 * so the two call sites can never drift out of sync on what "valid" means.
 */
export async function validateDiscountForOrder(code: string, subtotal: number) {
  const discount = await getDiscountByCode(code)
  const now = new Date()

  if (!discount || !discount.isActive) {
    return { valid: false as const, reason: "Code not found" }
  }
  if (discount.startsAt && discount.startsAt > now) {
    return { valid: false as const, reason: "Code not yet active" }
  }
  if (discount.expiresAt && discount.expiresAt < now) {
    return { valid: false as const, reason: "Code expired" }
  }
  if (discount.maxUses && discount.usedCount >= discount.maxUses) {
    return { valid: false as const, reason: "Code usage limit reached" }
  }
  if (discount.minOrderAmount && subtotal < discount.minOrderAmount) {
    return { valid: false as const, reason: `Minimum order amount not met` }
  }

  return { valid: true as const, discount }
}
