// Simple in-memory rate limiter (for MVP)
// In production, use Redis or Upstash

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitConfig {
  requests: number; // Max requests
  window: number; // Time window in milliseconds
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const key = identifier;
  const entry = store.get(key);

  // Clean up expired entries periodically
  if (Math.random() < 0.01) {
    cleanupExpired();
  }

  if (!entry || now > entry.resetAt) {
    // New window
    const resetAt = now + config.window;
    store.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: config.requests - 1,
      resetAt,
    };
  }

  if (entry.count >= config.requests) {
    // Rate limit exceeded
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
    };
  }

  // Increment count
  entry.count++;
  store.set(key, entry);

  return {
    allowed: true,
    remaining: config.requests - entry.count,
    resetAt: entry.resetAt,
  };
}

function cleanupExpired() {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}

// Preset configurations
export const RATE_LIMITS = {
  API_DEFAULT: { requests: 30, window: 60 * 1000 }, // 30 req/min
  API_WRITE: { requests: 10, window: 60 * 1000 }, // 10 req/min
  STRIPE_CHECKOUT: { requests: 3, window: 60 * 1000 }, // 3 req/min
} as const;
