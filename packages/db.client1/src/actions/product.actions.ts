import { prisma } from "../lib/prisma";
import { createAPIError } from "@paprflare/core";
import { mapPrismaError } from "../lib/prisma-error";
import type { Product, ProductCreate } from "@paprflare/core/client1";

export async function getAllProducts(): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      include: {
        images: {
          orderBy: { position: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return products.map((product) => ({
      ...product,
      price: product.price.toNumber(),
    }));
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to fetch products",
    });
  }
}

export async function getProduct(id: string): Promise<Product> {
  let product;

  try {
    product = await prisma.product.findUnique({
      where: { id },
      include: {
        images: {
          orderBy: { position: "asc" },
        },
      },
    });
  } catch (error) {
    throw mapPrismaError(error, { fallbackMessage: "Failed to fetch product" });
  }

  if (!product) {
    throw createAPIError("PRODUCT_NOT_FOUND", "Product does not exist");
  }

  return {
    ...product,
    price: product.price.toNumber(),
  };
}

export async function createProduct(data: ProductCreate): Promise<Product> {
  try {
    const product = await prisma.product.create({
      data: {
        slug: data.slug,
        name: data.name,
        deity: data.deity,
        category: data.category,
        description: data.description,
        heightIn: data.heightIn,
        weightKg: data.weightKg,
        price: data.price,
        artisanId: data.artisanId,

        images: {
          create: data.images.map((image) => ({
            url: image.url,
            position: image.position,
          })),
        },
      },
      include: {
        images: true,
      },
    });

    return {
      ...product,
      price: product.price.toNumber(),
    };
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to create product",
    });
  }
}

export async function updateProduct(
  id: string,
  data: ProductCreate,
): Promise<Product> {
  try {
    // Nested `images: { create: [...] }` on update only ADDS rows — it never
    // replaces existing ones, and will throw a unique constraint error
    // ([productId, position]) or silently duplicate images on repeat calls.
    // Replace the whole image set atomically in a transaction instead.
    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });

      return tx.product.update({
        where: { id },
        data: {
          slug: data.slug,
          name: data.name,
          deity: data.deity,
          category: data.category,
          description: data.description,
          heightIn: data.heightIn,
          weightKg: data.weightKg,
          price: data.price,
          artisanId: data.artisanId,

          images: {
            create: data.images.map((image) => ({
              url: image.url,
              position: image.position,
            })),
          },
        },
        include: {
          images: { orderBy: { position: "asc" } },
        },
      });
    });

    return {
      ...product,
      price: product.price.toNumber(),
    };
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to update product",
    });
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    await prisma.product.delete({ where: { id } });
  } catch (error) {
    const mapped = mapPrismaError(error, {
      fallbackMessage: "Failed to delete product",
    });
    // P2025 maps to generic NOT_FOUND — make it specific here
    if (mapped.code === "NOT_FOUND") {
      throw createAPIError("PRODUCT_NOT_FOUND", "Product does not exist");
    }
    throw mapped;
  }
}

export async function deleteAllProducts(): Promise<void> {
  try {
    await prisma.product.deleteMany();
  } catch (error) {
    throw mapPrismaError(error, {
      fallbackMessage: "Failed to delete all products",
    });
  }
}
