import { z } from 'zod';
import { buildSessionCookie, hashPassword, verifyPassword } from '../../lib/auth';
import { constantTimeEqual } from '../../lib/crypto';
import { checkRateLimit } from '../../lib/rateLimit';
import { jsonResponse, type Env } from '../../lib/types';

const LoginSchema = z
  .object({
    email: z.string().trim().email().max(160),
    password: z.string().min(6).max(128),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const rate = await checkRateLimit(request, env, 'auth_login', 8, 300);
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'Too many login attempts. Please wait 5 minutes.' },
      429,
      { 'Retry-After': String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Valid email and password are required.' }, 400);
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  if (!env.DB || !env.AUTH_SESSION_SECRET) {
    return jsonResponse(
      { error: 'Authentication storage or AUTH_SESSION_SECRET is not configured.' },
      503
    );
  }

  // Look up user in D1
  let user = await env.DB.prepare(
    'SELECT id, email, name, role, branch_slug, password_hash, is_active FROM users WHERE email = ?'
  )
    .bind(email)
    .first<{
      id: number;
      email: string;
      name: string;
      role: 'TRUST_ADMIN' | 'BRANCH_ADMIN';
      branch_slug: string | null;
      password_hash: string;
      is_active: number;
    }>();

  // Bootstrap primary Trust Admin from .dev.vars / Worker Secrets if users table has no matching row yet
  if (!user && env.ADMIN_EMAIL && env.ADMIN_INITIAL_PASSWORD) {
    if (
      constantTimeEqual(email, env.ADMIN_EMAIL.trim().toLowerCase()) &&
      constantTimeEqual(password, env.ADMIN_INITIAL_PASSWORD)
    ) {
      const pwHash = await hashPassword(password);
      await env.DB.prepare(
        `INSERT OR IGNORE INTO users (email, name, role, branch_slug, password_hash)
         VALUES (?, 'Trust Administrator', 'TRUST_ADMIN', 'mayapur', ?)`
      )
        .bind(email, pwHash)
        .run();

      user = await env.DB.prepare(
        'SELECT id, email, name, role, branch_slug, password_hash, is_active FROM users WHERE email = ?'
      )
        .bind(email)
        .first();
    }
  }

  if (!user || user.is_active !== 1) {
    return jsonResponse({ error: 'Invalid email or password.' }, 401);
  }

  const validPw = await verifyPassword(password, user.password_hash);
  if (!validPw) {
    return jsonResponse({ error: 'Invalid email or password.' }, 401);
  }

  const sessionId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO sessions (id, user_id, expires_at)
     VALUES (?, ?, datetime('now', '+12 hours'))`
  )
    .bind(sessionId, user.id)
    .run();

  const isProd = (env.ENVIRONMENT || '').toLowerCase() === 'production';
  const cookie = await buildSessionCookie(sessionId, env.AUTH_SESSION_SECRET, isProd);

  return jsonResponse(
    {
      ok: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        branchSlug: user.branch_slug,
      },
    },
    200,
    { 'Set-Cookie': cookie }
  );
};
