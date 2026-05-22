// apps/web/lib/redis.ts
// Redis / Upstash client singleton

import { isDemoMode } from "@/lib/utils";

let redisInstance: any = null;

export async function getRedis() {
  if (isDemoMode()) {
    // Return a mock Redis-like object in demo mode
    return createMockRedis();
  }

  if (!redisInstance) {
    const IORedis = (await import("ioredis")).default;
    redisInstance = new IORedis(process.env.REDIS_URL || "redis://localhost:6379", {
      maxRetriesPerRequest: 3,
      retryStrategy(times: number) {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      lazyConnect: true,
    });

    redisInstance.on("error", (err: Error) => {
      console.error("[Redis Error]", err.message);
    });

    await redisInstance.connect();
  }

  return redisInstance;
}

// Mock Redis for demo mode — stores data in-memory
function createMockRedis() {
  const store = new Map<string, string>();

  return {
    get: async (key: string) => store.get(key) || null,
    set: async (key: string, value: string, ...args: any[]) => {
      store.set(key, value);
      return "OK";
    },
    del: async (...keys: string[]) => {
      keys.forEach((k) => store.delete(k));
      return keys.length;
    },
    exists: async (key: string) => (store.has(key) ? 1 : 0),
    expire: async () => 1,
    ttl: async () => -1,
    publish: async () => 0,
    subscribe: async () => {},
    unsubscribe: async () => {},
    quit: async () => "OK",
    disconnect: () => {},
  };
}
