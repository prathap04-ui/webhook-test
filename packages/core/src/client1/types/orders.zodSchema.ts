// ============================================================
// ORDERS
// ============================================================

import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const OrderStatus = z.enum([
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
]);

export const OrderItemSchema = z.object({
  id: z.string().default(() => uuidv4()),
  orderId: z.string(),
  productId: z.string(),

  // snapshot fields — preserved even if product changes/deletes later
  productName: z.string().min(1),
  unitPrice: z.number().nonnegative(),
  quantity: z.number().int().positive(),

  createdAt: z.date().default(() => new Date()),
});

export const OrderItemCreateSchema = OrderItemSchema.omit({
  id: true,
  orderId: true,
  createdAt: true,
});

export const OrderSchema = z.object({
  id: z.string().default(() => uuidv4()),
  orderNumber: z.string().default(() => uuidv4()),

  userId: z.string(),
  status: OrderStatus.default("pending"),

  items: z.array(OrderItemSchema).min(1),

  // pricing snapshot (in case product prices change later)
  subtotal: z.number().nonnegative(),
  taxAmount: z.number().nonnegative().default(0),
  shippingAmount: z.number().nonnegative().default(0),
  total: z.number().nonnegative(),

  // shipping address snapshot — flattened, extend as needed
  shippingName: z.string().min(1),
  shippingPhone: z.string().min(1),
  shippingLine1: z.string().min(1),
  shippingLine2: z.string().nullable().default(null),
  shippingCity: z.string().min(1),
  shippingState: z.string().min(1),
  shippingPincode: z.string().regex(/^\d{6}$/, "pincode must be 6 digits"),
  shippingCountry: z.string().default("IN"),

  // payment — placeholder, wire up later
  paymentStatus: z.string().default("unpaid"),
  paymentMethod: z.string().nullable().default(null),
  paymentRef: z.string().nullable().default(null),

  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const OrderCreateSchema = OrderSchema.omit({
  id: true,
  orderNumber: true,
  status: true,
  items: true,
  paymentStatus: true,
  paymentMethod: true,
  paymentRef: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  items: z.array(OrderItemCreateSchema).min(1),
});

export type OrderStatusType = z.infer<typeof OrderStatus>;
export type OrderItem = z.infer<typeof OrderItemSchema>;
export type OrderItemCreate = z.infer<typeof OrderItemCreateSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type OrderCreate = z.infer<typeof OrderCreateSchema>;

export const PlaceOrderSchema = z.object({
  shippingName: z.string().min(1),
  shippingPhone: z.string().min(1),
  shippingLine1: z.string().min(1),
  shippingLine2: z.string().nullable().optional(),
  shippingCity: z.string().min(1),
  shippingState: z.string().min(1),
  shippingPincode: z.string().regex(/^\d{6}$/, "pincode must be 6 digits"),
  shippingCountry: z.string().default("IN"),
});

export const ALLOWED_TRANSITIONS: Record<OrderStatusType, OrderStatusType[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["refunded"],
  cancelled: [],
  refunded: [],
};

export const ORDER_STATUS_COLORS: Record<OrderStatusType, string> = {
  pending: "yellow",
  confirmed: "blue",
  processing: "blue",
  shipped: "blue",
  delivered: "green",
  cancelled: "red",
  refunded: "red",
};

export type PlaceOrderType = z.infer<typeof PlaceOrderSchema>;
