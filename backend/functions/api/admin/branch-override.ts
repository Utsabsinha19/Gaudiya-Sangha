import { z } from 'zod';
import { getAuthenticatedUser } from '../../lib/auth';
import { recordAuditLog } from '../../lib/tenant';
import { jsonResponse, type Env } from '../../lib/types';

const BranchOverrideSchema = z
  .object({
    branchSlug: z.string().trim().min(2).max(80),
    phone: z.string().trim().min(5).max(30).optional().or(z.literal('')),
    contactPerson: z.string().trim().min(2).max(120).optional().or(z.literal('')),
    festivalNotice: z.string().trim().max(240).optional().or(z.literal('')),
  })
  .strict();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const user = await getAuthenticatedUser(request, env);
  if (!user) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400);
  }

  const parsed = BranchOverrideSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'Invalid branch update payload' }, 400);
  }

  const { branchSlug, phone, contactPerson, festivalNotice } = parsed.data;

  // Enforce RBAC: BRANCH_ADMIN can only edit their assigned branch
  if (user.role === 'BRANCH_ADMIN' && user.branchSlug !== branchSlug) {
    return jsonResponse(
      { error: `Forbidden: your account is scoped to ${user.branchSlug || 'a single branch'}.` },
      403
    );
  }

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO branch_overrides (branch_slug, phone, contact_person, festival_notice, updated_by, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(branch_slug) DO UPDATE SET
         phone = COALESCE(NULLIF(excluded.phone, ''), branch_overrides.phone),
         contact_person = COALESCE(NULLIF(excluded.contact_person, ''), branch_overrides.contact_person),
         festival_notice = excluded.festival_notice,
         updated_by = excluded.updated_by,
         updated_at = datetime('now')`
    )
      .bind(branchSlug, phone || null, contactPerson || null, festivalNotice || null, user.email)
      .run();
  }

  await recordAuditLog(env, {
    actorEmail: user.email,
    actorRole: user.role,
    action: 'UPDATE_BRANCH_DETAILS',
    targetResource: branchSlug,
    details: { phone, contactPerson, festivalNotice },
  });

  return jsonResponse({ ok: true, branchSlug });
};
