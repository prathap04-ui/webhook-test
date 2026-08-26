import { RedisClient } from "@/lib/redis-client";
import { CacheKeys, CACHE_TTL } from "../lib/cache-keys";
import type { OrderStatusType } from "@paprflare/core/client1";
import {
  cancelOrder,
  getOrder,
  getUserOrders,
  placeOrder,
  updateOrderStatus,
} from "@client1/db";

export async function placeOrderCached(
  cache: RedisClient,
  userId: string,
  input: unknown,
) {
  const order = await placeOrder(userId, input);

  // placing an order touches three separate caches:
  // - the user's cart (now emptied)
  // - the user's order list (has a new entry)
  // - every purchased product's cache (stock just decremented)
  const productInvalidations = order.items.map((item) =>
    cache.del(CacheKeys.product(item.productId)),
  );

  await Promise.all([
    cache.del(CacheKeys.cart(userId)),
    cache.del(CacheKeys.userOrders(userId)),
    cache.del(CacheKeys.allProducts()), // stock changed, list view is stale
    ...productInvalidations,
  ]);

  return order;
}

export async function getOrderCached(
  cache: RedisClient,
  userId: string,
  orderId: string,
) {
  const key = CacheKeys.order(orderId);

  const cached = await cache.getJSON(key);
  // still verify ownership even on a cache hit — never trust cached
  // data to skip an authorization check
  if (cached && (cached as any).userId === userId) return cached;

  const order = await getOrder(userId, orderId);
  await cache.setJSON(key, order, CACHE_TTL.CATALOG);

  return order;
}

export async function getUserOrdersCached(cache: RedisClient, userId: string) {
  const key = CacheKeys.userOrders(userId);

  const cached = await cache.getJSON(key);
  if (cached) return cached;

  const orders = await getUserOrders(userId);
  await cache.setJSON(key, orders, CACHE_TTL.CART);

  return orders;
}

export async function cancelOrderCached(
  cache: RedisClient,
  userId: string,
  orderId: string,
) {
  const order = await cancelOrder(userId, orderId);

  const productInvalidations = order.items.map((item) =>
    cache.del(CacheKeys.product(item.productId)),
  );

  await Promise.all([
    cache.del(CacheKeys.order(orderId)),
    cache.del(CacheKeys.userOrders(userId)),
    cache.del(CacheKeys.allProducts()), // stock restored, list view is stale
    ...productInvalidations,
  ]);

  return order;
}

export async function updateOrderStatusCached(
  cache: RedisClient,
  orderId: string,
  nextStatus: OrderStatusType,
) {
  const order = await updateOrderStatus(orderId, nextStatus);

  await Promise.all([
    cache.del(CacheKeys.order(orderId)),
    cache.del(CacheKeys.userOrders(order.userId)),
  ]);

  return order;
}
