import { prisma } from "../lib/prisma";
import { createAPIError, APIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import { CartItemCreateSchema } from "@paprflare/core/client1";

// ============================================================
// SHARED: get or create the user's cart
// ============================================================

async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({ where: { userId } });

  if (!cart) {
    cart = await prisma.cart.create({ data: { userId } });
  }

  return cart;
}

// ============================================================
// GET CART
// ============================================================

export async function getCart(userId: string) {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          orderBy: { createdAt: "asc" },
          include: {
            product: {
              include: {
                images: { orderBy: { position: "asc" }, take: 1 },
              },
            },
          },
        },
      },
    });

    if (!cart) {
      return { id: null, userId, items: [], createdAt: null, updatedAt: null };
    }

    return {
      ...cart,
      items: cart.items.map((item) => ({
        ...item,
        product: { ...item.product, price: item.product.price.toNumber() },
      })),
    };
  } catch (error) {
    throw mapPrismaError(error, { fallbackMessage: "Failed to fetch cart" });
  }
}

// ============================================================
// ADD TO CART
// ============================================================

export async function addToCart(userId: string, input: unknown) {
  const parsed = CartItemCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Invalid cart item input",
      parsed.error.flatten(),
    );
  }

  const { productId, quantity } = parsed.data;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, stock: true },
    });

    if (!product) {
      throw createAPIError("PRODUCT_NOT_FOUND", "Product does not exist");
    }

    const cart = await getOrCreateCart(userId);

    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const newQuantity = (existingItem?.quantity ?? 0) + quantity;

    if (newQuantity > product.stock) {
      throw createAPIError(
        "CART_QUANTITY_EXCEEDS_STOCK",
        `Only ${product.stock} unit(s) of this product are available`,
        { available: product.stock, requested: newQuantity },
      );
    }

    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      create: { cartId: cart.id, productId, quantity },
      update: { quantity: newQuantity },
    });

    return getCart(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to add item to cart",
    });
  }
}

// ============================================================
// UPDATE CART ITEM QUANTITY
// ============================================================

export async function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number,
) {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Quantity must be a positive integer",
    );
  }

  try {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw createAPIError("CART_NOT_FOUND", "Cart does not exist");

    const item = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
    if (!item) throw createAPIError("CART_ITEM_NOT_FOUND", "Item not in cart");

    const product = await prisma.product.findUniqueOrThrow({
      where: { id: productId },
      select: { stock: true },
    });

    if (quantity > product.stock) {
      throw createAPIError(
        "CART_QUANTITY_EXCEEDS_STOCK",
        `Only ${product.stock} unit(s) of this product are available`,
        { available: product.stock, requested: quantity },
      );
    }

    await prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId } },
      data: { quantity },
    });

    return getCart(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to update cart item",
    });
  }
}

// ============================================================
// REMOVE FROM CART
// ============================================================

export async function removeFromCart(userId: string, productId: string) {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) throw createAPIError("CART_NOT_FOUND", "Cart does not exist");

    const item = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
    if (!item) throw createAPIError("CART_ITEM_NOT_FOUND", "Item not in cart");

    await prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    return getCart(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to remove cart item",
    });
  }
}

// ============================================================
// CLEAR CART
// ============================================================

export async function clearCart(userId: string) {
  try {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      return { id: null, userId, items: [], createdAt: null, updatedAt: null };
    }

    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    return getCart(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, { fallbackMessage: "Failed to clear cart" });
  }
}
