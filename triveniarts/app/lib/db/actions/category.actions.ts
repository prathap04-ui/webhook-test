import { Prisma } from "@/generated/prisma/client";
import { prisma as db } from "../prisma";

export async function getCategoryById(id: string) {
  return db.category.findUnique({ where: { id } });
}

export async function getCategoryBySlug(slug: string) {
  return db.category.findUnique({ where: { slug } });
}

/** Top-level categories with their immediate children — nav / mega-menu shape. */
export async function getCategoryTree() {
  return db.category.findMany({
    where: { parentId: null },
    include: { children: true },
    orderBy: { name: "asc" },
  });
}

export async function listCategories() {
  return db.category.findMany({ orderBy: { name: "asc" } });
}

export async function createCategory(data: Prisma.CategoryCreateInput) {
  return db.category.create({ data });
}

export async function updateCategory(
  id: string,
  data: Prisma.CategoryUpdateInput,
) {
  return db.category.update({ where: { id }, data });
}

export async function deleteCategory(id: string) {
  return db.category.delete({ where: { id } });
}
