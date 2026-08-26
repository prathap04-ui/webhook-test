"use server"

import { prisma } from "@/app/lib/db/prisma"
import {
  createProductSchema,
  updateProductSchema,
  type CreateProductInput,
  type UpdateProductInput,
} from "@/app/lib/zod"
import { Prisma } from "@/generated/prisma/client"

// ============================================================================
// READ
// ============================================================================

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      category: true,
      reviews: {
        take: 10,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true } } },
      },
    },
  })
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { category: true },
  })
}

export type ProductListParams = {
  categorySlug?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  materialType?: string
  sortBy?: "price_asc" | "price_desc" | "newest"
  page?: number
  pageSize?: number
}

export async function listProducts(params: ProductListParams = {}) {
  const {
    categorySlug,
    search,
    minPrice,
    maxPrice,
    materialType,
    sortBy = "newest",
    page = 1,
    pageSize = 24,
  } = params

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(categorySlug && { category: { slug: categorySlug } }),
    ...(materialType && { materialType }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { detail: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...((minPrice !== undefined || maxPrice !== undefined) && {
      price: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sortBy === "price_asc"
      ? { price: "asc" }
      : sortBy === "price_desc"
        ? { price: "desc" }
        : { createdAt: "desc" }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

/**
 * Admin catalogue listing — unlike listProducts(), this deliberately
 * includes inactive/soft-deleted products so admins can see and restore
 * them, and skips the storefront-only category/price filters in favor of
 * a plain search box across the whole catalogue.
 */
export async function listProductsAdmin(
  params: { search?: string; page?: number; pageSize?: number } = {}
) {
  const { search, page = 1, pageSize = 100 } = params

  const where: Prisma.ProductWhereInput = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ],
    }),
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

export async function getRelatedProducts(
  productId: string,
  categoryId: string | null,
  limit = 4
) {
  if (!categoryId) return []
  return prisma.product.findMany({
    where: { categoryId, isActive: true, id: { not: productId } },
    take: limit,
  })
}

// ============================================================================
// WRITE (admin)
// ============================================================================

export async function createProduct(input: CreateProductInput) {
  const data = createProductSchema.parse(input)
  return prisma.product.create({ data })
}

export async function updateProduct(id: string, input: UpdateProductInput) {
  const data = updateProductSchema.parse(input)
  return prisma.product.update({ where: { id }, data })
}

export async function deleteProduct(id: string) {
  // Soft delete — preserves referential integrity with existing OrderItems
  // (which snapshot product data anyway) while hiding it from the storefront.
  return prisma.product.update({ where: { id }, data: { isActive: false } })
}

export async function adjustProductStock(id: string, delta: number) {
  return prisma.product.update({
    where: { id },
    data: { stock: { increment: delta } },
  })
}

/**
 * Atomically decrements stock, refusing to go below zero. Use inside order
 * placement so two concurrent checkouts can't oversell the last idol.
 * Returns null if there wasn't enough stock.
 */
export async function decrementStockIfAvailable(id: string, quantity: number) {
  const result = await prisma.product.updateMany({
    where: { id, stock: { gte: quantity } },
    data: { stock: { decrement: quantity } },
  })
  return result.count > 0
}
