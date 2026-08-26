import { prisma } from "../lib/prisma";
import { createAPIError, APIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import {
  ALLOWED_TRANSITIONS,
  PlaceOrderSchema,
  type Order,
  type OrderStatusType,
} from "@paprflare/core/client1";

function serializeOrder(order: any): Order {
  return {
    ...order,
    subtotal: order.subtotal.toNumber(),
    taxAmount: order.taxAmount.toNumber(),
    shippingAmount: order.shippingAmount.toNumber(),
    total: order.total.toNumber(),
    items: order.items.map((item: any) => ({
      ...item,
      unitPrice: item.unitPrice.toNumber(),
    })),
  };
}

// ============================================================
// PLACE ORDER (from the user's current cart)
// ============================================================

export async function placeOrder(userId: string, input: unknown) {
  const parsed = PlaceOrderSchema.safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "SHIPPING_ADDRESS_INVALID",
      "Invalid shipping details",
      parsed.error.flatten(),
    );
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: { items: { include: { product: true } } },
      });

      if (!cart || cart.items.length === 0) {
        throw createAPIError("CART_EMPTY", "Your cart is empty");
      }

      // re-validate stock for every item inside the transaction, since
      // stock may have changed since the cart was last viewed
      for (const item of cart.items) {
        if (item.quantity > item.product.stock) {
          throw createAPIError(
            "CART_QUANTITY_EXCEEDS_STOCK",
            `${item.product.name} only has ${item.product.stock} unit(s) left`,
            {
              productId: item.productId,
              available: item.product.stock,
              requested: item.quantity,
            },
          );
        }
      }

      const subtotal = cart.items.reduce(
        (sum, item) => sum + item.product.price.toNumber() * item.quantity,
        0,
      );

      // tax/shipping calculation is a placeholder — replace once
      // GST slabs per category and shipping rules are defined
      const taxAmount = 0;
      const shippingAmount = 0;
      const total = subtotal + taxAmount + shippingAmount;

      const created = await tx.order.create({
        data: {
          userId,
          subtotal,
          taxAmount,
          shippingAmount,
          total,
          shippingName: parsed.data.shippingName,
          shippingPhone: parsed.data.shippingPhone,
          shippingLine1: parsed.data.shippingLine1,
          shippingLine2: parsed.data.shippingLine2 ?? null,
          shippingCity: parsed.data.shippingCity,
          shippingState: parsed.data.shippingState,
          shippingPincode: parsed.data.shippingPincode,
          shippingCountry: parsed.data.shippingCountry,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              unitPrice: item.product.price,
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // decrement stock for each purchased product
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // empty the cart now that it's been converted to an order
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return created;
    });

    return serializeOrder(order);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, { fallbackMessage: "Failed to place order" });
  }
}

// ============================================================
// GET ORDER (must belong to the requesting user)
// ============================================================

export async function getOrder(userId: string, orderId: string) {
  let order;

  try {
    order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
  } catch (error) {
    throw mapPrismaError(error, { fallbackMessage: "Failed to fetch order" });
  }

  if (!order) {
    throw createAPIError("ORDER_NOT_FOUND", "Order does not exist");
  }

  if (order.userId !== userId) {
    // don't leak existence of another user's order — treat as not found
    throw createAPIError("ORDER_NOT_FOUND", "Order does not exist");
  }

  return serializeOrder(order);
}

// ============================================================
// LIST USER'S ORDERS
// ============================================================

export async function getUserOrders(userId: string) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    return orders.map(serializeOrder);
  } catch (error) {
    throw mapPrismaError(error, { fallbackMessage: "Failed to fetch orders" });
  }
}

// ============================================================
// CANCEL ORDER (user-initiated — restores stock)
// ============================================================

export async function cancelOrder(userId: string, orderId: string) {
  try {
    const order = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!existing || existing.userId !== userId) {
        throw createAPIError("ORDER_NOT_FOUND", "Order does not exist");
      }

      if (
        !ALLOWED_TRANSITIONS[existing.status as OrderStatusType].includes(
          "cancelled",
        )
      ) {
        throw createAPIError(
          "ORDER_CANNOT_BE_CANCELLED",
          `Order cannot be cancelled from status "${existing.status}"`,
        );
      }

      // restore stock for each item
      for (const item of existing.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }

      return tx.order.update({
        where: { id: orderId },
        data: { status: "cancelled" },
        include: { items: true },
      });
    });

    return serializeOrder(order);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, { fallbackMessage: "Failed to cancel order" });
  }
}

// ============================================================
// UPDATE ORDER STATUS (admin/internal use — enforces valid transitions)
// ============================================================

export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatusType,
) {
  try {
    const existing = await prisma.order.findUnique({ where: { id: orderId } });

    if (!existing) {
      throw createAPIError("ORDER_NOT_FOUND", "Order does not exist");
    }

    const currentStatus = existing.status as OrderStatusType;

    if (!ALLOWED_TRANSITIONS[currentStatus].includes(nextStatus)) {
      throw createAPIError(
        "ORDER_STATUS_TRANSITION_INVALID",
        `Cannot transition order from "${currentStatus}" to "${nextStatus}"`,
      );
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: nextStatus },
      include: { items: true },
    });

    return serializeOrder(order);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to update order status",
    });
  }
}
