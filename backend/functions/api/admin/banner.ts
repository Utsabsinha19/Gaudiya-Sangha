import { z } from 'zod';
import { getAuthenticatedUser } from '../../lib/auth';
import { constantTimeEqual } from '../../lib/crypto';
import { recordAuditLog } from '../../lib/tenant';
import { jsonResponse, type Env } from '../../lib/types';

const BannerSchema = z
  .object({
    active: z.boolean(),
    title: z.string().trim().min(1).max(120),
    subtitle: z.string().trim().max(200).default(''),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const adminKey = env.ADMIN_API_KEY;
  const providedKey = request.headers.get('X-Admin-Key') || '';
  const hasValidApiKey = Boolean(adminKey && providedKey && constantTimeEqual(adminKey, providedKey));
  const sessionUser = hasValidApiKey ? null : await getAuthenticatedUser(request, env);

  if (!hasValidApiKey && !sessionUser) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = BannerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid banner payload' }, 400);
  }

  if (!env.SANGHA_KV) {
    return jsonResponse({ error: 'SANGHA_KV namespace is not bound' }, 503);
  }

  await env.SANGHA_KV.put('festival_banner', JSON.stringify(parsed.data));

  await recordAuditLog(env, {
    actorEmail: sessionUser?.email || 'api-key-admin',
    actorRole: sessionUser?.role || 'TRUST_ADMIN',
    action: 'UPDATE_FESTIVAL_BANNER',
    targetResource: 'festival_banner',
    details: parsed.data,
  });

  return jsonResponse({ ok: true, banner: parsed.data });
};
