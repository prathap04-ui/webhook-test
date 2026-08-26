import Redis from "ioredis";

// Same hot-reload guard as lib/db.ts — one connection per process, not per
// file save.
const globalForRedis = globalThis as unknown as {
  redis: Redis | undefined;
};

export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL as string, {
    maxRetriesPerRequest: 3,
    // Avoid crashing the process on transient connection errors; callers
    // should treat cache failures as non-fatal (see cache/client.ts).
    retryStrategy(times) {
      return Math.min(times * 200, 2000);
    },
  });

if (process.env.NODE_ENV !== "production") {
  globalForRedis.redis = redis;
}

redis.on("error", (err) => {
  console.error("[redis] connection error:", err.message);
});
