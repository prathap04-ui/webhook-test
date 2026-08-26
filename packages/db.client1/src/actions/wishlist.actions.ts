import { prisma } from "../lib/prisma";
import { createAPIError, APIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import { WishlistItemCreateSchema } from "@paprflare/core/client1";

// ============================================================
// SHARED: get or create the user's wishlist
// ============================================================

async function getOrCreateWishlist(userId: string) {
  let wishlist = await prisma.wishlist.findUnique({ where: { userId } });

  if (!wishlist) {
    wishlist = await prisma.wishlist.create({ data: { userId } });
  }

  return wishlist;
}

// ============================================================
// GET WISHLIST
// ============================================================

export async function getWishlist(userId: string) {
  try {
    const wishlist = await prisma.wishlist.findUnique({
      where: { userId },
      include: {
        items: {
          orderBy: { createdAt: "desc" },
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

    if (!wishlist) {
      return { id: null, userId, items: [], createdAt: null, updatedAt: null };
    }

    return {
      ...wishlist,
      items: wishlist.items.map((item) => ({
        ...item,
        product: { ...item.product, price: item.product.price.toNumber() },
      })),
    };
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to fetch wishlist",
    });
  }
}

// ============================================================
// ADD TO WISHLIST
// ============================================================

export async function addToWishlist(userId: string, input: unknown) {
  const parsed = WishlistItemCreateSchema.safeParse(input);
  if (!parsed.success) {
    throw createAPIError(
      "VALIDATION_ERROR",
      "Invalid wishlist item input",
      parsed.error.flatten(),
    );
  }

  const { productId } = parsed.data;

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });

    if (!product) {
      throw createAPIError("PRODUCT_NOT_FOUND", "Product does not exist");
    }

    const wishlist = await getOrCreateWishlist(userId);

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        wishlistId_productId: { wishlistId: wishlist.id, productId },
      },
    });

    if (existing) {
      throw createAPIError(
        "WISHLIST_ITEM_ALREADY_EXISTS",
        "This product is already in your wishlist",
      );
    }

    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
    });

    return getWishlist(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to add item to wishlist",
    });
  }
}

// ============================================================
// REMOVE FROM WISHLIST
// ============================================================

export async function removeFromWishlist(userId: string, productId: string) {
  try {
    const wishlist = await prisma.wishlist.findUnique({ where: { userId } });

    if (!wishlist) {
      throw createAPIError("WISHLIST_NOT_FOUND", "Wishlist does not exist");
    }

    const item = await prisma.wishlistItem.findUnique({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    });

    if (!item) {
      throw createAPIError("WISHLIST_ITEM_NOT_FOUND", "Item not in wishlist");
    }

    await prisma.wishlistItem.delete({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    });

    return getWishlist(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to remove wishlist item",
    });
  }
}

// ============================================================
// MOVE WISHLIST ITEM TO CART (common e-commerce action)
// ============================================================

export async function moveWishlistItemToCart(
  userId: string,
  productId: string,
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, stock: true },
    });

    if (!product) {
      throw createAPIError("PRODUCT_NOT_FOUND", "Product does not exist");
    }

    if (product.stock < 1) {
      throw createAPIError(
        "PRODUCT_OUT_OF_STOCK",
        "This product is currently out of stock",
      );
    }

    await prisma.$transaction(async (tx) => {
      const wishlist = await tx.wishlist.findUnique({ where: { userId } });

      if (wishlist) {
        await tx.wishlistItem.deleteMany({
          where: { wishlistId: wishlist.id, productId },
        });
      }

      let cart = await tx.cart.findUnique({ where: { userId } });
      if (!cart) {
        cart = await tx.cart.create({ data: { userId } });
      }

      const existingCartItem = await tx.cartItem.findUnique({
        where: { cartId_productId: { cartId: cart.id, productId } },
      });

      await tx.cartItem.upsert({
        where: { cartId_productId: { cartId: cart.id, productId } },
        create: { cartId: cart.id, productId, quantity: 1 },
        update: { quantity: (existingCartItem?.quantity ?? 0) + 1 },
      });
    });

    return getWishlist(userId);
  } catch (error) {
    if (error instanceof APIError) throw error;
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to move item to cart",
    });
  }
}
