import { Redis } from "ioredis";

export class RedisClient {
  redis: Redis;
  constructor(redis: Redis) {
    this.redis = redis;
  }

  async get(key: string) {
    return this.redis.get(key);
  }

  async set(key: string, value: string, ttl?: number) {
    if (ttl) {
      return this.redis.set(key, value, "EX", ttl);
    }
    return this.redis.set(key, value);
  }

  async del(key: string) {
    return this.redis.del(key);
  }

  async ttl(key: string) {
    return this.redis.ttl(key);
  }

  async ping() {
    return this.redis.ping();
  }

  async quit() {
    return this.redis.quit();
  }

  // NOTE: KEYS is O(N) and blocks Redis while scanning — fine for
  // low-volume admin/invalidation use, but switch to SCAN if this
  // is ever called on a hot path or against a large keyspace.
  async keys(pattern: string) {
    return this.redis.keys(pattern);
  }

  async flushall() {
    return this.redis.flushall();
  }

  async hgetall(key: string) {
    return this.redis.hgetall(key);
  }

  async hset(key: string, field: string, value: string) {
    return this.redis.hset(key, field, value);
  }

  async hdel(key: string, field: string) {
    return this.redis.hdel(key, field);
  }

  async hget(key: string, field: string) {
    return this.redis.hget(key, field);
  }

  async hsetnx(key: string, field: string, value: string) {
    return this.redis.hsetnx(key, field, value);
  }

  async hincrby(key: string, field: string, value: number) {
    return this.redis.hincrby(key, field, value);
  }

  async hincrbyfloat(key: string, field: string, value: number) {
    return this.redis.hincrbyfloat(key, field, value);
  }

  async hlen(key: string) {
    return this.redis.hlen(key);
  }

  async hkeys(key: string) {
    return this.redis.hkeys(key);
  }

  async hvals(key: string) {
    return this.redis.hvals(key);
  }

  async hexists(key: string, field: string) {
    return this.redis.hexists(key, field);
  }

  // ---- JSON convenience helpers ----

  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await this.redis.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  async setJSON(key: string, value: unknown, ttl?: number) {
    const raw = JSON.stringify(value);
    return this.set(key, raw, ttl);
  }

  // deletes every key matching a pattern (uses KEYS — see note above)
  async delByPattern(pattern: string) {
    const matched = await this.redis.keys(pattern);
    if (matched.length === 0) return 0;
    return this.redis.del(...matched);
  }
}
