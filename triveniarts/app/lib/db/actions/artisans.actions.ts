"use server"

import { prisma } from "@/app/lib/db/prisma"
import { z } from "zod"

const artisanContactSchema = z.object({
  name: z.string().min(1).max(150),
  phone: z.string().regex(/^\+?[0-9]{7,15}$/, "Enter a valid phone number"),
  email: z.string().email(),
})

export async function getActiveArtisanContact() {
  return prisma.artisanContact.findFirst({ where: { isActive: true } })
}

/**
 * Upserts the single active artisan contact — same singleton pattern as
 * TaxProfile. Deactivates any existing contact first, since only one is
 * shown to customers at a time (see the model comment in schema.prisma for
 * the multi-artisan caveat).
 */
export async function setArtisanContact(input: unknown) {
  const data = artisanContactSchema.parse(input)

  return prisma.$transaction(async (tx) => {
    await tx.artisanContact.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    })
    return tx.artisanContact.create({ data: { ...data, isActive: true } })
  })
}
