"use server"

import { OrderStatus, PaymentStatus } from "@/generated/prisma/client"
import {
  CreateOrderInput,
  createOrderSchema,
  updateOrderStatusSchema,
} from "../../zod"
import { prisma } from "../prisma"
import { calculateOrderGst, isInterStateSupply } from "@/lib/gst"
import { calculateOrderTokenAdvance } from "@/lib/token.advance";
import { getActiveArtisanContact } from "./artisans.actions";
import { sendOrderWelcomeEmail } from "../../email";
// Statuses at which an order can still be cancelled — once packed, the
// artisan has committed real labor/material to the specific negotiated
// piece, so cancellation stops being available past that point.
const CANCELLABLE_STATUSES: OrderStatus[] = [
  "PENDING",
  "TOKEN_PAID",
  "IN_NEGOTIATION",
]

// ============================================================================
// READ
// ============================================================================

export async function getOrderById(orderId: string) {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      shippingAddress: true,
      billingAddress: true,
      payments: true,
      discount: true,
    },
  })
}

export async function getOrdersByUserId(
  userId: string,
  page = 1,
  pageSize = 10
) {
  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      include: { items: true, payments: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where: { userId } }),
  ])
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

// ============================================================================
// CHECKOUT — token advance only, never the full price
// ============================================================================

function generateOrderNumber() {
  const year = new Date().getFullYear()
  const random = Math.floor(Math.random() * 1_000_000)
    .toString()
    .padStart(6, "0")
  return `ORD-${year}-${random}`
}

/**
 * Places an order and calculates the token advance due at checkout — NOT
 * the full order value. The estimated total (based on today's listed
 * prices) is stored for reference/GST purposes, but the actual final price
 * is only fixed later, once the customer and artisan agree on it directly
 * (see markOrderInProgress). Never trusts client-sent prices — always reads
 * live Product rows and snapshots them onto OrderItem.
 */
export async function createOrder(userId: string, input: CreateOrderInput) {
  const parsed = createOrderSchema.parse(input)

  const order = await prisma.$transaction(async (tx) => {
    // 1. Validate shipping (and optional billing) address belongs to user
    const shippingAddress = await tx.address.findFirst({
      where: { id: parsed.shippingAddressId, userId },
    })
    if (!shippingAddress) throw new Error("Shipping address not found")

    if (parsed.billingAddressId) {
      const billingAddress = await tx.address.findFirst({
        where: { id: parsed.billingAddressId, userId },
      })
      if (!billingAddress) throw new Error("Billing address not found")
    }

    // 2. Load live product data for every requested item
    const productIds = parsed.items.map((i) => i.productId)
    const products = await tx.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    })
    const productMap = new Map(products.map((p) => [p.id, p]))

    // 3. Check stock + decrement atomically per line item. Stock is still
    // reserved at checkout time even though the price isn't final — the
    // customer has committed to this specific piece via the token advance.
    const orderItemsData: {
      productId: string
      nameSnapshot: string
      skuSnapshot: string
      imageSnapshot: string | null
      priceSnapshot: number
      heightInchesSnapshot: number
      weightKgSnapshot: number
      materialTypeSnapshot: string
      hsnCodeSnapshot: string
      gstRateSnapshot: number
      quantity: number
      lineTotal: number
    }[] = []

    let estimatedSubtotal = 0

    for (const line of parsed.items) {
      const product = productMap.get(line.productId)
      if (!product)
        throw new Error(`Product ${line.productId} not found or unavailable`)
      if (product.stock < line.quantity) {
        throw new Error(`Insufficient stock for ${product.name}`)
      }

      const decremented = await tx.product.updateMany({
        where: { id: product.id, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      })
      if (decremented.count === 0) {
        throw new Error(`Insufficient stock for ${product.name}`)
      }

      const lineTotal = product.price * line.quantity
      estimatedSubtotal += lineTotal

      orderItemsData.push({
        productId: product.id,
        nameSnapshot: product.name,
        skuSnapshot: product.sku,
        imageSnapshot: product.images[0] ?? null,
        priceSnapshot: product.price,
        heightInchesSnapshot: Number(product.heightInches),
        weightKgSnapshot: Number(product.weightKg),
        materialTypeSnapshot: product.materialType,
        hsnCodeSnapshot: product.hsnCode,
        gstRateSnapshot: Number(product.gstRate),
        quantity: line.quantity,
        lineTotal,
      })
    }

    // 4. Resolve discount, if any — applied to the estimate only; discounts
    // are re-evaluated against the real final price at packing time too.
    let estimatedDiscountAmount = 0
    let discountId: string | null = null

    if (parsed.discountCode) {
      const discount = await tx.discount.findUnique({
        where: { code: parsed.discountCode.toUpperCase() },
      })
      const now = new Date()
      const isValid =
        discount &&
        discount.isActive &&
        (!discount.startsAt || discount.startsAt <= now) &&
        (!discount.expiresAt || discount.expiresAt >= now) &&
        (!discount.maxUses || discount.usedCount < discount.maxUses) &&
        (!discount.minOrderAmount ||
          estimatedSubtotal >= discount.minOrderAmount)

      if (!isValid) throw new Error("Discount code is invalid or expired")

      discountId = discount!.id
      estimatedDiscountAmount =
        discount!.type === "PERCENTAGE"
          ? Math.round((estimatedSubtotal * discount!.value) / 100)
          : discount!.type === "FIXED_AMOUNT"
            ? Math.min(discount!.value, estimatedSubtotal)
            : 0 // FREE_SHIPPING handled via shippingAmount below

      await tx.discount.update({
        where: { id: discount!.id },
        data: { usedCount: { increment: 1 } },
      })
    }

    // 5. Resolve seller tax profile + determine inter vs intra-state supply
    const taxProfile = await tx.taxProfile.findFirst({
      where: { isActive: true },
    })
    if (!taxProfile) throw new Error("Store tax profile is not configured")

    const isInterState = isInterStateSupply(
      taxProfile.stateCode,
      shippingAddress.stateCode
    )

    const gst = calculateOrderGst(
      orderItemsData.map((item) => ({
        taxableValue: item.lineTotal,
        gstRate: item.gstRateSnapshot,
      })),
      isInterState
    )

    const orderItemsWithGst = orderItemsData.map((item, i) => ({
      ...item,
      gstAmountSnapshot: gst.lines[i].gstAmount,
    }))

    // 6. Token advance — calculated from each item's size/weight, not price
    // alone (see src/lib/token-advance.ts for the full reasoning).
    const advance = calculateOrderTokenAdvance(
      orderItemsData.map((item) => ({
        price: item.priceSnapshot,
        weightKg: item.weightKgSnapshot,
        heightInches: item.heightInchesSnapshot,
        quantity: item.quantity,
      }))
    )

    // 7. Shipping — placeholder logic, wire up to your real rate rules
    const estimatedShippingAmount = 0
    const estimatedTaxAmount = gst.totalGst
    const estimatedTotal =
      estimatedSubtotal -
      estimatedDiscountAmount +
      estimatedShippingAmount +
      estimatedTaxAmount

    // 8. Create order + items. Status starts PENDING — becomes TOKEN_PAID
    // once the advance payment is confirmed (see confirmTokenAdvancePayment).
    const created = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        status: "PENDING",
        estimatedSubtotal,
        estimatedDiscountAmount,
        estimatedShippingAmount,
        estimatedTaxAmount,
        estimatedTotal,
        tokenAdvanceAmount: advance.totalAdvance,
        placeOfSupplyState: shippingAddress.stateCode,
        isInterState,
        cgstAmount: gst.totalCgst,
        sgstAmount: gst.totalSgst,
        igstAmount: gst.totalIgst,
        sellerGstin: taxProfile.gstin,
        discountId,
        shippingAddressId: parsed.shippingAddressId,
        billingAddressId: parsed.billingAddressId ?? null,
        notes: parsed.notes,
        items: { create: orderItemsWithGst },
      },
      include: { items: true },
    })

    // 9. Clear the user's cart now that items are committed to an order
    await tx.cartItem.deleteMany({ where: { cart: { userId } } })

    return created
  })

  return order
}

/**
 * Returns the token advance disclosure info needed by the pre-payment
 * dialog — the advance amount, and the artisan's contact details so the
 * customer can see who they'll be discussing final pricing with before
 * they pay. Call this to render the dialog; call createOrder only after
 * the customer confirms.
 */
export async function getTokenAdvanceDisclosure(
  orderItems: {
    price: number
    weightKg: number
    heightInches: number
    quantity: number
  }[]
) {
  const advance = calculateOrderTokenAdvance(orderItems)
  const artisan = await getActiveArtisanContact()

  return {
    totalAdvance: advance.totalAdvance,
    lines: advance.lines,
    artisan,
  }
}

/**
 * Marks the token advance as paid. Called from the payment webhook/confirm
 * flow once the gateway confirms the TOKEN_ADVANCE payment succeeded. Moves
 * the order to TOKEN_PAID and fires the welcome email connecting the
 * customer with the artisan.
 */
export async function confirmTokenAdvancePayment(orderId: string) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: "TOKEN_PAID" },
    include: { items: true, user: true },
  })

  const artisan = await getActiveArtisanContact()
  if (artisan) {
    await sendOrderWelcomeEmail(order, artisan).catch((err) => {
      // Email failure shouldn't fail the payment confirmation — log and move
      // on; the order/artisan contact can always be looked up manually.
      console.error(
        `Failed to send welcome email for order ${order.orderNumber}:`,
        err
      )
    })
  }

  return order
}

// ============================================================================
// NEGOTIATION → PACKING → BALANCE LIFECYCLE
// ============================================================================

/** Moves an order into active negotiation once the customer/artisan connect. */
export async function markOrderInNegotiation(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "TOKEN_PAID") {
    throw new Error(`Cannot start negotiation from status ${order.status}`)
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: "IN_NEGOTIATION" },
  })
}

/** Marks the final price agreed and crafting underway. */
export async function markOrderInProgress(
  orderId: string,
  agreedTotal: number
) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "IN_NEGOTIATION") {
    throw new Error(`Cannot confirm final price from status ${order.status}`)
  }
  if (agreedTotal < order.tokenAdvanceAmount) {
    throw new Error(
      "Final price cannot be less than the token advance already paid"
    )
  }

  return prisma.order.update({
    where: { id: orderId },
    data: {
      status: "IN_PROGRESS",
      finalTotal: agreedTotal,
      finalTotalSetAt: new Date(),
    },
  })
}

/**
 * Marks the piece packed and ready — this is the trigger to request the
 * balance payment from the customer. finalTotal must already be set (via
 * markOrderInProgress) before packing.
 */
export async function markOrderPacked(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "IN_PROGRESS") {
    throw new Error(`Cannot mark packed from status ${order.status}`)
  }
  if (order.finalTotal == null) {
    throw new Error("Final price must be agreed before marking an order packed")
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: "PACKED" },
  })
}

/**
 * Sends the balance payment request. Call this right after markOrderPacked
 * (kept separate so the actual "request sent" email/notification trigger
 * can be retried independently of the packed-status transition).
 */
export async function requestBalancePayment(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "PACKED") {
    throw new Error(
      `Cannot request balance payment from status ${order.status}`
    )
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: "AWAITING_BALANCE_PAYMENT" },
  })
}

/** The remaining amount owed once the final price is set. */
export function calculateBalanceDue(order: {
  finalTotal: number | null
  tokenAdvanceAmount: number
}) {
  if (order.finalTotal == null) return null
  return Math.max(order.finalTotal - order.tokenAdvanceAmount, 0)
}

/**
 * Confirms the balance payment succeeded — the only path to PAID (and
 * therefore the only path to shipping). There is no COD path in this
 * business: an order that doesn't reach PAID via balance payment stays
 * unshipped indefinitely, or gets explicitly CANCELLED.
 */
export async function confirmBalancePayment(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "AWAITING_BALANCE_PAYMENT") {
    throw new Error(
      `Cannot confirm balance payment from status ${order.status}`
    )
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: "PAID" },
  })
}

export async function markOrderShipped(orderId: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } })
  if (!order) throw new Error("Order not found")
  if (order.status !== "PAID") {
    // This is the hard business rule: no COD, no shipping without the
    // balance payment confirmed first.
    throw new Error("Order cannot ship until the balance payment is confirmed")
  }

  return prisma.order.update({
    where: { id: orderId },
    data: { status: "SHIPPED" },
  })
}

export async function markOrderDelivered(orderId: string) {
  return prisma.order.update({
    where: { id: orderId },
    data: { status: "DELIVERED" },
  })
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const parsed = updateOrderStatusSchema.parse({ orderId, status })
  return prisma.order.update({
    where: { id: parsed.orderId },
    data: { status: parsed.status },
  })
}

/**
 * Cancels an order and restocks its items. Allowed while still early in the
 * lifecycle (before the artisan has committed to a final price and begun
 * crafting) — including if the customer asks for COD, which this business
 * never offers, so that request is handled as a cancellation.
 */
export async function cancelOrder(orderId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    })
    if (!order) throw new Error("Order not found")
    if (!CANCELLABLE_STATUSES.includes(order.status)) {
      throw new Error(
        `Order cannot be cancelled once ${order.status.toLowerCase().split("_").join(" ")}`
      )
    }

    for (const item of order.items) {
      if (item.productId) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        })
      }
    }

    return tx.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED" },
    })
  })
}
