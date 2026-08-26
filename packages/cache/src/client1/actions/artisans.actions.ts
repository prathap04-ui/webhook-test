import { RedisClient } from "@/lib/redis-client";
import { CacheKeys, CACHE_TTL } from "../lib/cache-keys";
import {
  createArtisan,
  deleteArtisan,
  getAllArtisans,
  getArtisan,
  getArtisanBySlug,
  updateArtisan,
} from "@client1/db";
import type { Artisan } from "@paprflare/core/client1";

export async function getAllArtisansCached(
  cache: RedisClient,
): Promise<Artisan[]> {
  const key = CacheKeys.allArtisans();

  const cached = await cache.getJSON<Artisan[]>(key);
  if (cached) return cached;

  const artisans = await getAllArtisans();
  await cache.setJSON(key, artisans, CACHE_TTL.CATALOG);

  return artisans;
}

export async function getArtisanCached(
  cache: RedisClient,
  id: string,
): Promise<Artisan> {
  const key = CacheKeys.artisan(id);

  const cached = await cache.getJSON<Artisan>(key);
  if (cached) return cached;

  const artisan = await getArtisan(id);
  await cache.setJSON(key, artisan, CACHE_TTL.CATALOG);

  return artisan;
}

export async function getArtisanBySlugCached(
  cache: RedisClient,
  slug: string,
): Promise<Artisan> {
  const key = CacheKeys.artisanBySlug(slug);

  const cached = await cache.getJSON<Artisan>(key);
  if (cached) return cached;

  const artisan = await getArtisanBySlug(slug);
  await cache.setJSON(key, artisan, CACHE_TTL.CATALOG);

  return artisan;
}

export async function createArtisanCached(
  cache: RedisClient,
  input: unknown,
): Promise<Artisan> {
  const artisan = await createArtisan(input);
  await cache.del(CacheKeys.allArtisans());
  return artisan;
}

export async function updateArtisanCached(
  cache: RedisClient,
  id: string,
  input: unknown,
): Promise<Artisan> {
  const artisan = await updateArtisan(id, input);

  await Promise.all([
    cache.del(CacheKeys.artisan(id)),
    cache.del(CacheKeys.artisanBySlug(artisan.slug)),
    cache.del(CacheKeys.allArtisans()),
    // products embed artisan data indirectly in some views — safest
    // to also drop the product list cache when artisan details change
    cache.del(CacheKeys.allProducts()),
  ]);

  return artisan;
}

export async function deleteArtisanCached(
  cache: RedisClient,
  id: string,
): Promise<void> {
  const existing = await getArtisan(id).catch(() => null);

  await deleteArtisan(id);

  await Promise.all([
    cache.del(CacheKeys.artisan(id)),
    existing
      ? cache.del(CacheKeys.artisanBySlug(existing.slug))
      : Promise.resolve(),
    cache.del(CacheKeys.allArtisans()),
  ]);
}
