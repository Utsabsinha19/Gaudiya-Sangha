import { hashIp } from './crypto';
import type { Env } from './types';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * KV-backed sliding-window rate limiter per hashed client IP.
 */
export async function checkRateLimit(
  request: Request,
  env: Env,
  scope: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  if (!env.SANGHA_KV) {
    return { allowed: true, remaining: maxRequests, retryAfterSeconds: 0 };
  }

  const clientIp =
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    '127.0.0.1';

  const ipHash = await hashIp(clientIp);
  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `rl:${scope}:${ipHash}:${bucket}`;

  const currentRaw = await env.SANGHA_KV.get(key);
  const current = currentRaw ? parseInt(currentRaw, 10) : 0;

  if (current >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: windowSeconds,
    };
  }

  await env.SANGHA_KV.put(key, String(current + 1), {
    expirationTtl: windowSeconds + 10,
  });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - (current + 1)),
    retryAfterSeconds: 0,
  };
}
