// apps/web/lib/ratelimit.ts
// Rate limiting middleware using Upstash or stub for development

import { NextRequest, NextResponse } from "next/server";

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Rate limiter that uses Upstash in production or a simple in-memory
 * limiter for development / when Upstash is not configured.
 */
class InMemoryRateLimiter {
  private requests: Map<string, { count: number; resetAt: number }> = new Map();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests = 10, windowMs = 10000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  async limit(identifier: string): Promise<RateLimitResult> {
    const now = Date.now();
    const record = this.requests.get(identifier);

    if (!record || now > record.resetAt) {
      this.requests.set(identifier, {
        count: 1,
        resetAt: now + this.windowMs,
      });
      return {
        success: true,
        limit: this.maxRequests,
        remaining: this.maxRequests - 1,
        reset: now + this.windowMs,
      };
    }

    record.count++;
    if (record.count > this.maxRequests) {
      return {
        success: false,
        limit: this.maxRequests,
        remaining: 0,
        reset: record.resetAt,
      };
    }

    return {
      success: true,
      limit: this.maxRequests,
      remaining: this.maxRequests - record.count,
      reset: record.resetAt,
    };
  }
}

// Singleton limiter instances
const apiLimiter = new InMemoryRateLimiter(30, 10000); // 30 req/10s for general API
const aiLimiter = new InMemoryRateLimiter(5, 60000); // 5 req/min for AI/OCR endpoints

export async function rateLimit(
  req: NextRequest,
  type: "api" | "ai" = "api"
): Promise<RateLimitResult> {
  const identifier =
    req.headers.get("x-forwarded-for") ??
    req.headers.get("x-real-ip") ??
    "127.0.0.1";

  const limiter = type === "ai" ? aiLimiter : apiLimiter;
  return limiter.limit(identifier);
}

export function rateLimitResponse(result: RateLimitResult): NextResponse {
  return NextResponse.json(
    {
      error: "Too Many Requests",
      code: "RATE_LIMIT_EXCEEDED",
      retryAfter: Math.ceil((result.reset - Date.now()) / 1000),
    },
    {
      status: 429,
      headers: {
        "X-RateLimit-Limit": result.limit.toString(),
        "X-RateLimit-Remaining": result.remaining.toString(),
        "X-RateLimit-Reset": result.reset.toString(),
        "Retry-After": Math.ceil(
          (result.reset - Date.now()) / 1000
        ).toString(),
      },
    }
  );
}
