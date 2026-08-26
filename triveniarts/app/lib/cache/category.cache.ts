import { cacheAside, cacheDel, cacheKeys, TTL } from "./client";
import {
  getCategoryBySlug,
  getCategoryTree,
} from "@/app/lib/db/actions/category.actions";

export async function getCachedCategoryBySlug(slug: string) {
  return cacheAside(cacheKeys.category(slug), TTL.CATEGORY, () =>
    getCategoryBySlug(slug),
  );
}

/** Nav / mega-menu tree — read on nearly every page load, so it's worth caching aggressively. */
export async function getCachedCategoryTree() {
  return cacheAside(cacheKeys.categoryTree(), TTL.CATEGORY_TREE, () =>
    getCategoryTree(),
  );
}

export async function invalidateCategoryCache(slug?: string) {
  if (slug) await cacheDel(cacheKeys.category(slug));
  await cacheDel(cacheKeys.categoryTree());
}
