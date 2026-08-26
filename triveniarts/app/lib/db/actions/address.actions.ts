"use server"

import {
  CreateAddressInput,
  createAddressSchema,
  UpdateAddressInput,
  updateAddressSchema,
} from "../../zod"
import { prisma } from "../prisma"

// ============================================================================
// READ
// ============================================================================

export async function getAddressesByUserId(userId: string) {
  return prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  })
}

export async function getAddressById(userId: string, addressId: string) {
  return prisma.address.findFirst({
    where: { id: addressId, userId },
  })
}

// ============================================================================
// WRITE
// ============================================================================

/**
 * Creates an address for a user. If `isDefault` is set (or this is the
 * user's first address), unsets isDefault on any other address of the same
 * type so there's only ever one default shipping and one default billing
 * address per user.
 */
export async function createAddress(userId: string, input: CreateAddressInput) {
  const data = createAddressSchema.parse(input)

  return prisma.$transaction(async (tx) => {
    const existingCount = await tx.address.count({
      where: { userId, type: data.type },
    })
    const shouldBeDefault = data.isDefault || existingCount === 0

    if (shouldBeDefault) {
      await tx.address.updateMany({
        where: { userId, type: data.type, isDefault: true },
        data: { isDefault: false },
      })
    }

    return tx.address.create({
      data: { ...data, userId, isDefault: shouldBeDefault },
    })
  })
}

export async function updateAddress(
  userId: string,
  addressId: string,
  input: UpdateAddressInput
) {
  const data = updateAddressSchema.parse(input)

  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  })
  if (!existing) throw new Error("Address not found")

  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.address.updateMany({
        where: {
          userId,
          type: data.type ?? existing.type,
          isDefault: true,
          id: { not: addressId },
        },
        data: { isDefault: false },
      })
    }

    return tx.address.update({ where: { id: addressId }, data })
  })
}

export async function deleteAddress(userId: string, addressId: string) {
  const existing = await prisma.address.findFirst({
    where: { id: addressId, userId },
  })
  if (!existing) throw new Error("Address not found")

  // Block deleting an address that's referenced by an existing order (FK is
  // Restrict for shippingAddress) — surface a clean error instead of letting
  // the DB constraint throw a raw Prisma error up to the route handler.
  const usedInOrder = await prisma.order.findFirst({
    where: {
      OR: [{ shippingAddressId: addressId }, { billingAddressId: addressId }],
    },
    select: { id: true },
  })
  if (usedInOrder) {
    throw new Error("Cannot delete an address used by an existing order")
  }

  await prisma.address.delete({ where: { id: addressId } })

  // If we just deleted the default, promote the most recent remaining
  // address of the same type to default so the user always has one.
  if (existing.isDefault) {
    const next = await prisma.address.findFirst({
      where: { userId, type: existing.type },
      orderBy: { createdAt: "desc" },
    })
    if (next) {
      await prisma.address.update({
        where: { id: next.id },
        data: { isDefault: true },
      })
    }
  }

  return { success: true }
}
