import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

const ProductCategory = z.enum(["bronze", "printed", "pooja"]);

export const ProductImageSchema = z.object({
  id: z.string().default(() => uuidv4()),
  url: z.string().url(),
  position: z.number().int().nonnegative(),
  productId: z.string(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export const ProductSchema = z.object({
  id: z.string().default(() => uuidv4()),
  slug: z
    .string()
    .min(1)
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "slug must be lowercase, hyphen-separated",
    ),
  name: z.string().min(1).max(200),
  deity: z.string().min(1).max(200),
  category: ProductCategory,
  description: z.string().min(1),
  heightIn: z.number().positive(),
  weightKg: z.number().positive(),
  price: z.number().nonnegative(),
  images: z.array(ProductImageSchema).max(4), // enforce max 4 images here too
  artisanId: z.string().nullable().default(null),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().default(() => new Date()),
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductImage = z.infer<typeof ProductImageSchema>;
export type ProductCategoryType = z.infer<typeof ProductCategory>;

export const ProductImageCreateSchema = ProductImageSchema.omit({
  id: true,
  productId: true,
  createdAt: true,
  updatedAt: true,
});

export const ProductCreateSchema = ProductSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  images: z.array(ProductImageCreateSchema).max(4),
});

export type ProductCreate = z.infer<typeof ProductCreateSchema>;

export type ProductImageCreate = z.infer<typeof ProductImageCreateSchema>;
