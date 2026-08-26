import { z } from "zod"

// ============================================================================
// PRODUCT
// ============================================================================

// Base shape — mirrors your original `Product` type exactly, plus the DB-only
// fields (id, sku, stock, isActive, timestamps) that Prisma adds.
export const productSchema = z.object({
  id: z.string().cuid(),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "slug must be lowercase, hyphen-separated"
    ),
  name: z.string().min(1).max(200),
  detail: z.string().min(1).max(300),

  price: z.number().int().nonnegative(), // paise
  oldPrice: z.number().int().nonnegative().optional().nullable(),

  tag: z.string().min(1).max(50),

  images: z.array(z.string().url()).min(1, "at least one image is required"),
  description: z.string().min(1),

  heightInches: z.coerce.number().positive().max(1000),
  weightKg: z.coerce.number().positive().max(1000),
  materialType: z.string().min(1).max(100),

  // GST / invoicing (India)
  hsnCode: z.string().min(4).max(8),
  gstRate: z.number().nonnegative().max(100).default(5),

  sku: z.string().min(1).max(64),
  stock: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),

  categoryId: z.string().cuid().optional().nullable(),

  createdAt: z.date(),
  updatedAt: z.date(),
})

// --- Input schemas (for API routes / forms) --------------------------------

// Create: no id/timestamps, oldPrice must be >= price when present
const createProductBaseSchema = productSchema
  .omit({
    id: true,
    createdAt: true,
    updatedAt: true,
    stock: true,
    isActive: true,
  })
  .partial({ oldPrice: true, categoryId: true })
  .extend({
    stock: z.number().int().nonnegative().default(0),
    isActive: z.boolean().default(true),
  })

export const createProductSchema = createProductBaseSchema.refine(
  (data) => data.oldPrice == null || data.oldPrice >= data.price,
  {
    message: "oldPrice must be greater than or equal to price",
    path: ["oldPrice"],
  }
)

// Kept separate from the refined version above so `.partial()` stays
// available (refine()'d schemas lose the plain-object helper methods).
export const updateProductSchema = createProductBaseSchema.partial()

// Public-facing type (what your storefront actually renders) — matches the
// original TypeScript type 1:1, derived from the DB schema rather than
// redeclared by hand so the two can't drift.
export const publicProductSchema = productSchema.pick({
  slug: true,
  name: true,
  detail: true,
  price: true,
  oldPrice: true,
  tag: true,
  images: true,
  description: true,
  heightInches: true,
  weightKg: true,
  materialType: true,
})

export type Product = z.infer<typeof productSchema>
export type CreateProductInput = z.infer<typeof createProductSchema>
export type UpdateProductInput = z.infer<typeof updateProductSchema>
export type PublicProduct = z.infer<typeof publicProductSchema>

// ============================================================================
// CATEGORY
// ============================================================================

export const categorySchema = z.object({
  id: z.string().cuid(),
  slug: z.string().min(1).max(120),
  name: z.string().min(1).max(150),
  parentId: z.string().cuid().optional().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const createCategorySchema = categorySchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
})

export type Category = z.infer<typeof categorySchema>
export type CreateCategoryInput = z.infer<typeof createCategorySchema>

// ============================================================================
// REVIEW
// ============================================================================

export const reviewSchema = z.object({
  id: z.string().cuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().max(150).optional().nullable(),
  comment: z.string().max(3000).optional().nullable(),
  productId: z.string().cuid(),
  userId: z.string(),
  isVerifiedPurchase: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const createReviewSchema = reviewSchema.omit({
  id: true,
  userId: true, // taken from session, not client input
  isVerifiedPurchase: true, // derived server-side
  createdAt: true,
  updatedAt: true,
})

export type Review = z.infer<typeof reviewSchema>
export type CreateReviewInput = z.infer<typeof createReviewSchema>
