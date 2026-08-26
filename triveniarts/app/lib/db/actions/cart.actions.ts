"use server"

import { prisma } from "@/app/lib/db/prisma"
import { addToCartSchema, type AddToCartInput } from "@/app/lib/zod"

// ============================================================================
// READ
// ============================================================================

export async function getCartByUserId(userId: string) {
  return prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            select: {
              id: true,
              slug: true,
              name: true,
              price: true,
              images: true,
              stock: true,
              isActive: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  })
}

/**
 * Returns an existing cart or creates one. Every user has at most one cart
 * (enforced by the unique userId on Cart), so this is safe to call on every
 * "view cart" request.
 */
export async function getOrCreateCart(userId: string) {
  const existing = await getCartByUserId(userId)
  if (existing) return existing

  await prisma.cart.create({ data: { userId } })
  return getCartByUserId(userId)
}

// ============================================================================
// WRITE
// ============================================================================

export async function addToCart(userId: string, input: AddToCartInput) {
  const { productId, quantity } = addToCartSchema.parse(input)

  const cart = await prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
  })

  // Same product added twice collapses into one row with incremented qty,
  // enforced by the @@unique([cartId, productId]) constraint in the schema.
  return prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: { increment: quantity } },
  })
}

export async function updateCartItemQuantity(
  userId: string,
  cartItemId: string,
  quantity: number
) {
  // Ownership check — a cart item can only be modified by its cart's owner.
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
  })
  if (!item) throw new Error("Cart item not found")

  return prisma.cartItem.update({
    where: { id: cartItemId },
    data: { quantity },
  })
}

export async function removeCartItem(userId: string, cartItemId: string) {
  const item = await prisma.cartItem.findFirst({
    where: { id: cartItemId, cart: { userId } },
  })
  if (!item) throw new Error("Cart item not found")

  return prisma.cartItem.delete({ where: { id: cartItemId } })
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) return

  return prisma.cartItem.deleteMany({ where: { cartId: cart.id } })
}
