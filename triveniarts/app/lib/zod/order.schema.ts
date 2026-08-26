import { z } from "zod"
import { addressSchema } from "./address.schema"

// ============================================================================
// ENUMS (mirror prisma schema.prisma enums exactly)
// ============================================================================

export const orderStatusEnum = z.enum([
  "PENDING",
  "TOKEN_PAID",
  "IN_NEGOTIATION",
  "IN_PROGRESS",
  "PACKED",
  "AWAITING_BALANCE_PAYMENT",
  "PAID",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
])

export const paymentPurposeEnum = z.enum(["TOKEN_ADVANCE", "BALANCE"])

export const paymentStatusEnum = z.enum([
  "PENDING",
  "AUTHORIZED",
  "CAPTURED",
  "FAILED",
  "REFUNDED",
  "PARTIALLY_REFUNDED",
])

export const discountTypeEnum = z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"])

// ============================================================================
// DISCOUNT / COUPON
// ============================================================================

export const discountSchema = z
  .object({
    id: z.string().cuid(),
    code: z.string().min(3).max(30).toUpperCase(),
    type: discountTypeEnum,
    value: z.number().int().nonnegative(),
    minOrderAmount: z.number().int().nonnegative().optional().nullable(),
    maxUses: z.number().int().positive().optional().nullable(),
    usedCount: z.number().int().nonnegative().default(0),
    startsAt: z.date().optional().nullable(),
    expiresAt: z.date().optional().nullable(),
    isActive: z.boolean().default(true),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .refine((d) => d.type !== "PERCENTAGE" || d.value <= 100, {
    message: "percentage discount value cannot exceed 100",
    path: ["value"],
  })

export const applyDiscountSchema = z.object({
  code: z.string().min(3).max(30),
})

export type Discount = z.infer<typeof discountSchema>
export type ApplyDiscountInput = z.infer<typeof applyDiscountSchema>

// ============================================================================
// ORDER ITEM (immutable snapshot at purchase time)
// ============================================================================

export const orderItemSchema = z.object({
  id: z.string().cuid(),
  orderId: z.string().cuid(),
  productId: z.string().cuid().optional().nullable(),

  nameSnapshot: z.string(),
  skuSnapshot: z.string(),
  imageSnapshot: z.string().url().optional().nullable(),
  priceSnapshot: z.number().int().nonnegative(),
  heightInchesSnapshot: z.coerce.number().positive(),
  weightKgSnapshot: z.coerce.number().positive(),
  materialTypeSnapshot: z.string(),

  quantity: z.number().int().positive(),
  lineTotal: z.number().int().nonnegative(),

  createdAt: z.date(),
})

export type OrderItem = z.infer<typeof orderItemSchema>

// ============================================================================
// PAYMENT
// ============================================================================

export const paymentSchema = z.object({
  id: z.string().cuid(),
  orderId: z.string().cuid(),
  purpose: paymentPurposeEnum,
  provider: z.string().min(1),
  providerPaymentId: z.string().optional().nullable(),
  method: z.string().optional().nullable(),
  amount: z.number().int().nonnegative(),
  currency: z.string().length(3).default("INR"),
  status: paymentStatusEnum.default("PENDING"),
  rawResponse: z.record(z.string(), z.unknown()).optional().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type Payment = z.infer<typeof paymentSchema>

// ============================================================================
// ORDER
// ============================================================================

export const orderSchema = z.object({
  id: z.string().cuid(),
  orderNumber: z.string(),
  userId: z.string(),

  status: orderStatusEnum.default("PENDING"),

  items: z.array(orderItemSchema).min(1),
  payments: z.array(paymentSchema).default([]),

  // Estimated pricing at checkout time — not a promise. See Order model
  // comment in schema.prisma.
  estimatedSubtotal: z.number().int().nonnegative(),
  estimatedDiscountAmount: z.number().int().nonnegative().default(0),
  estimatedShippingAmount: z.number().int().nonnegative().default(0),
  estimatedTaxAmount: z.number().int().nonnegative().default(0),
  estimatedTotal: z.number().int().nonnegative(),

  // The commitment payment charged at checkout, calculated from size/weight.
  tokenAdvanceAmount: z.number().int().nonnegative(),

  // Set once the artisan and customer agree a final price (status ->
  // IN_PROGRESS). Null until then.
  finalTotal: z.number().int().nonnegative().optional().nullable(),
  finalTotalSetAt: z.date().optional().nullable(),

  discountId: z.string().cuid().optional().nullable(),

  shippingAddressId: z.string().cuid(),
  billingAddressId: z.string().cuid().optional().nullable(),
  shippingAddress: addressSchema.optional(),
  billingAddress: addressSchema.optional().nullable(),

  notes: z.string().max(1000).optional().nullable(),

  createdAt: z.date(),
  updatedAt: z.date(),
})

// --- Checkout / creation input ----------------------------------------------

// What the client actually sends when placing an order. Prices/totals are
// NEVER trusted from the client — they're recomputed server-side from live
// product data, so this input schema deliberately excludes them.
export const createOrderSchema = z.object({
  shippingAddressId: z.string().cuid(),
  billingAddressId: z.string().cuid().optional(),
  discountCode: z.string().min(3).max(30).optional(),
  notes: z.string().max(1000).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().cuid(),
        quantity: z.number().int().positive().max(20),
      })
    )
    .min(1, "order must contain at least one item"),
})

export const updateOrderStatusSchema = z.object({
  orderId: z.string().cuid(),
  status: orderStatusEnum,
})

export type Order = z.infer<typeof orderSchema>
export type CreateOrderInput = z.infer<typeof createOrderSchema>
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>