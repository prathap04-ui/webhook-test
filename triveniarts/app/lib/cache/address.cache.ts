import { redis } from "@/app/lib/cache/redis"
import { cacheKeys, TTL } from "./client"
import {
  getAddressesByUserId as dbGetAddressesByUserId,
  createAddress as dbCreateAddress,
  updateAddress as dbUpdateAddress,
  deleteAddress as dbDeleteAddress,
} from "@/app/lib/db/actions/address.actions"
import type {
  CreateAddressInput,
  UpdateAddressInput,
} from "@/app/lib/zod"

// Addresses are cached as a full list per user (there are rarely more than a
// handful), same pattern as Cart — every write invalidates the whole list
// rather than patching individual entries.

export async function getCachedAddressesByUserId(userId: string) {
  const key = cacheKeys.addressList(userId)
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached)

  const addresses = await dbGetAddressesByUserId(userId)
  await redis.set(key, JSON.stringify(addresses), "EX", TTL.ADDRESS)
  return addresses
}

export async function createAddressCached(
  userId: string,
  input: CreateAddressInput
) {
  const result = await dbCreateAddress(userId, input)
  await invalidateAddressCache(userId)
  return result
}

export async function updateAddressCached(
  userId: string,
  addressId: string,
  input: UpdateAddressInput
) {
  const result = await dbUpdateAddress(userId, addressId, input)
  await invalidateAddressCache(userId)
  return result
}

export async function deleteAddressCached(userId: string, addressId: string) {
  const result = await dbDeleteAddress(userId, addressId)
  await invalidateAddressCache(userId)
  return result
}

export async function invalidateAddressCache(userId: string) {
  await redis.del(cacheKeys.addressList(userId))
}
