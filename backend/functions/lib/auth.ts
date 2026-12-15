import { computeHmacSha256Hex, constantTimeEqual } from './crypto';
import type { Env } from './types';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'TRUST_ADMIN' | 'BRANCH_ADMIN';
  branchSlug: string | null;
}

const SESSION_COOKIE_NAME = 'igs_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim();
  const out = new Uint8Array(new ArrayBuffer(clean.length / 2));
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2$${toHex(salt)}$${toHex(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'pbkdf2') return false;

  const salt = fromHex(parts[1]);
  const expectedHex = parts[2];

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  const actualHex = toHex(new Uint8Array(derived));
  return constantTimeEqual(actualHex, expectedHex);
}

export async function buildSessionCookie(
  sessionId: string,
  secret: string,
  isProduction: boolean
): Promise<string> {
  const sig = await computeHmacSha256Hex(secret, sessionId);
  const value = `${sessionId}.${sig}`;
  const attrs = [
    `${SESSION_COOKIE_NAME}=${value}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isProduction) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

export function extractSessionIdFromCookieHeader(cookieHeader: string | null): {
  sessionId: string;
  signature: string;
} | null {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(';').map((c) => c.trim());
  const match = cookies.find((c) => c.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!match) return null;
  const raw = match.slice(SESSION_COOKIE_NAME.length + 1);
  const dotIdx = raw.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  return {
    sessionId: raw.slice(0, dotIdx),
    signature: raw.slice(dotIdx + 1),
  };
}

export async function getAuthenticatedUser(request: Request, env: Env): Promise<AuthUser | null> {
  const secret = env.AUTH_SESSION_SECRET;
  if (!secret) return null;

  const parsed = extractSessionIdFromCookieHeader(request.headers.get('Cookie'));
  if (!parsed) return null;

  const expectedSig = await computeHmacSha256Hex(secret, parsed.sessionId);
  if (!constantTimeEqual(expectedSig, parsed.signature)) return null;

  if (!env.DB) return null;

  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, u.role, u.branch_slug
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.id = ? AND s.expires_at > datetime('now') AND u.is_active = 1`
  )
    .bind(parsed.sessionId)
    .first<{
      id: number;
      email: string;
      name: string;
      role: 'TRUST_ADMIN' | 'BRANCH_ADMIN';
      branch_slug: string | null;
    }>();

  if (!row) return null;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    branchSlug: row.branch_slug,
  };
}
