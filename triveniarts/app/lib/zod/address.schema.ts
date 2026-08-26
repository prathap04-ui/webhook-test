import { z } from "zod"

export const addressTypeEnum = z.enum(["SHIPPING", "BILLING"])

export const addressSchema = z.object({
  id: z.string().cuid(),
  userId: z.string(),
  type: addressTypeEnum.default("SHIPPING"),

  fullName: z.string().min(1).max(150),
  phone: z.string().regex(/^\+?[0-9]{7,15}$/, "enter a valid phone number"),
  line1: z.string().min(1).max(200),
  line2: z.string().max(200).optional().nullable(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  postalCode: z.string().min(3).max(12),
  country: z.string().length(2).default("IN"), // ISO 3166-1 alpha-2
  isDefault: z.boolean().default(false),

  createdAt: z.date(),
  updatedAt: z.date(),
})

export const createAddressSchema = addressSchema.omit({
  id: true,
  userId: true, // taken from session
  createdAt: true,
  updatedAt: true,
})

export const updateAddressSchema = createAddressSchema.partial()

export type Address = z.infer<typeof addressSchema>
export type AddressType = z.infer<typeof addressTypeEnum>
export type CreateAddressInput = z.infer<typeof createAddressSchema>
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>
