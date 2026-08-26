"use server"

import { z } from "zod"
import { prisma } from "../prisma"

const taxProfileSchema = z.object({
  legalName: z.string().min(1).max(200),
  gstin: z
    .string()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z][Z][0-9A-Z]$/,
      "Enter a valid 15-character GSTIN"
    ),
  registeredState: z.string().min(1).max(100),
  stateCode: z.string().length(2, "GST state code must be 2 digits"),
  addressLine: z.string().min(1).max(300),
  city: z.string().min(1).max(100),
  postalCode: z.string().min(3).max(12),
})

export async function getActiveTaxProfile() {
  return prisma.taxProfile.findFirst({ where: { isActive: true } })
}

/**
 * Upserts the store's single active tax profile. Deactivates any existing
 * profile first — a store has exactly one active GSTIN at a time in this
 * model (see the model comment in schema.prisma for the multi-entity caveat).
 */
export async function setTaxProfile(input: unknown) {
  const data = taxProfileSchema.parse(input)

  return prisma.$transaction(async (tx) => {
    await tx.taxProfile.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    })
    return tx.taxProfile.create({ data: { ...data, isActive: true } })
  })
}
