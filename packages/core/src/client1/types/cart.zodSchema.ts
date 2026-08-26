
// ============================================================
// CART
// ============================================================

import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const CartItemSchema = z.object({
  id: z.string().default(() => uuidv4()),
  cartId: z.string(),
  productId: z.string(),
  quantity: z.number().int().positive().default(1),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const CartItemCreateSchema = CartItemSchema.omit({
  id: true,
  cartId: true,
  createdAt: true,
  updatedAt: true,
});

export const CartSchema = z.object({
  id: z.string().default(() => uuidv4()),
  userId: z.string(),
  items: z.array(CartItemSchema).default([]),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export type CartItem = z.infer<typeof CartItemSchema>;
export type CartItemCreate = z.infer<typeof CartItemCreateSchema>;
export type Cart = z.infer<typeof CartSchema>;