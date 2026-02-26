import { describe, it, expect, beforeEach } from 'vitest';
import { rateLimit, RATE_LIMITS } from '@/app/lib/utils/rate-limit';

describe('rateLimit', () => {
  const testConfig = { requests: 3, window: 1000 }; // 3 requests per second

  it('should allow requests within limit', () => {
    const result1 = rateLimit('test-user-1', testConfig);
    expect(result1.allowed).toBe(true);
    expect(result1.remaining).toBe(2);

    const result2 = rateLimit('test-user-1', testConfig);
    expect(result2.allowed).toBe(true);
    expect(result2.remaining).toBe(1);

    const result3 = rateLimit('test-user-1', testConfig);
    expect(result3.allowed).toBe(true);
    expect(result3.remaining).toBe(0);
  });

  it('should block requests exceeding limit', () => {
    rateLimit('test-user-2', testConfig);
    rateLimit('test-user-2', testConfig);
    rateLimit('test-user-2', testConfig);

    const result = rateLimit('test-user-2', testConfig);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('should reset after window expires', async () => {
    const shortConfig = { requests: 2, window: 100 }; // 100ms window

    rateLimit('test-user-3', shortConfig);
    rateLimit('test-user-3', shortConfig);

    const blocked = rateLimit('test-user-3', shortConfig);
    expect(blocked.allowed).toBe(false);

    // Wait for window to expire
    await new Promise(resolve => setTimeout(resolve, 150));

    const allowed = rateLimit('test-user-3', shortConfig);
    expect(allowed.allowed).toBe(true);
    expect(allowed.remaining).toBe(1);
  });

  it('should track different identifiers separately', () => {
    rateLimit('user-a', testConfig);
    rateLimit('user-a', testConfig);
    rateLimit('user-a', testConfig);

    const resultA = rateLimit('user-a', testConfig);
    expect(resultA.allowed).toBe(false);

    const resultB = rateLimit('user-b', testConfig);
    expect(resultB.allowed).toBe(true);
  });
});

describe('RATE_LIMITS presets', () => {
  it('should have correct configurations', () => {
    expect(RATE_LIMITS.API_DEFAULT).toEqual({ requests: 30, window: 60000 });
    expect(RATE_LIMITS.API_WRITE).toEqual({ requests: 10, window: 60000 });
    expect(RATE_LIMITS.STRIPE_CHECKOUT).toEqual({ requests: 3, window: 60000 });
  });
});
