/**
 * Constant-time string/byte comparison to prevent timing side-channel attacks.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < bufA.length; i++) {
    diff |= bufA[i] ^ bufB[i];
  }
  return diff === 0;
}

/**
 * Computes HMAC-SHA256 hex digest using the Web Crypto API.
 */
export async function computeHmacSha256Hex(secret: string, payload: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const bytes = new Uint8Array(signatureBuffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Verifies an HMAC-SHA256 hex signature in constant time.
 */
export async function verifyHmacSha256(
  secret: string,
  payload: string,
  providedHexSignature: string
): Promise<boolean> {
  if (!secret || !providedHexSignature) return false;
  const expected = await computeHmacSha256Hex(secret, payload);
  return constantTimeEqual(expected.toLowerCase(), providedHexSignature.trim().toLowerCase());
}

/**
 * Privacy-preserving SHA-256 hash of client IP for rate-limit keys and audit logs.
 */
export async function hashIp(ip: string): Promise<string> {
  const data = new TextEncoder().encode(ip);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateReceiptNumber(orderId: string): string {
  const year = new Date().getUTCFullYear();
  const suffix = orderId.replace(/[^A-Za-z0-9]/g, '').slice(-6).toUpperCase();
  return `IGS-80G-${year}-${suffix}`;
}
