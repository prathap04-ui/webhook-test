import { z } from "zod"

// ============================================================================
// CART ITEM
// ============================================================================

export const cartItemSchema = z.object({
  id: z.string().cuid(),
  cartId: z.string().cuid(),
  productId: z.string().cuid(),
  quantity: z.number().int().positive().max(20, "max 20 per idol — contact us for bulk orders"),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const addToCartSchema = z.object({
  productId: z.string().cuid(),
  quantity: z.number().int().positive().max(20).default(1),
})

export const updateCartItemSchema = z.object({
  cartItemId: z.string().cuid(),
  quantity: z.number().int().positive().max(20),
})

export const removeCartItemSchema = z.object({
  cartItemId: z.string().cuid(),
})

// ============================================================================
// CART (with nested items + product summary, useful for API responses)
// ============================================================================

export const cartItemWithProductSchema = cartItemSchema.extend({
  product: z.object({
    id: z.string().cuid(),
    slug: z.string(),
    name: z.string(),
    price: z.number().int(),
    images: z.array(z.string().url()),
    stock: z.number().int(),
  }),
})

export const cartSchema = z.object({
  id: z.string().cuid(),
  userId: z.string(),
  items: z.array(cartItemWithProductSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export type CartItem = z.infer<typeof cartItemSchema>
export type AddToCartInput = z.infer<typeof addToCartSchema>
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>
export type RemoveCartItemInput = z.infer<typeof removeCartItemSchema>
export type Cart = z.infer<typeof cartSchema>

// ============================================================================
// WISHLIST
// ============================================================================

export const wishlistItemSchema = z.object({
  id: z.string().cuid(),
  userId: z.string(),
  productId: z.string().cuid(),
  createdAt: z.date(),
})

export const addToWishlistSchema = z.object({
  productId: z.string().cuid(),
})

export type WishlistItem = z.infer<typeof wishlistItemSchema>
export type AddToWishlistInput = z.infer<typeof addToWishlistSchema>