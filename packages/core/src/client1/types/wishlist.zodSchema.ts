// ============================================================
// WISHLIST
// ============================================================

import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const WishlistItemSchema = z.object({
  id: z.string().default(() => uuidv4()),
  wishlistId: z.string(),
  productId: z.string(),
  createdAt: z.date().default(() => new Date()),
});

export const WishlistItemCreateSchema = WishlistItemSchema.omit({
  id: true,
  wishlistId: true,
  createdAt: true,
});

export const WishlistSchema = z.object({
  id: z.string().default(() => uuidv4()),
  userId: z.string(),
  items: z.array(WishlistItemSchema).default([]),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export type WishlistItem = z.infer<typeof WishlistItemSchema>;
export type WishlistItemCreate = z.infer<typeof WishlistItemCreateSchema>;
export type Wishlist = z.infer<typeof WishlistSchema>;
