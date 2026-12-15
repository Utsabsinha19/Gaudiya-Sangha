import type { Env } from './types';

export interface TenantContext {
  id: string;
  slug: string;
  domain: string;
  name: string;
  trustRegNumber: string;
  urn80g: string;
  themeIndigo: string;
  themeSaffron: string;
  themeGold: string;
  fcraActive: boolean;
}

const DEFAULT_TENANT: TenantContext = {
  id: 'igs-primary',
  slug: 'gaudiya-sangha',
  domain: 'gaudiyasangha.org',
  name: 'International Gaudiya Sangha',
  trustRegNumber: 'S/45218/1984-85 (12A & 80G Registered)',
  urn80g: 'AAATI0000AF20214',
  themeIndigo: '#16264C',
  themeSaffron: '#D96B27',
  themeGold: '#B88B3A',
  fcraActive: false,
};

/**
 * Resolves the active tenant by Host header (or X-Tenant-Slug) with KV/D1 support.
 */
export async function resolveTenant(request: Request, env: Env): Promise<TenantContext> {
  const host = (request.headers.get('Host') || '').split(':')[0].toLowerCase();
  const slugHeader = (request.headers.get('X-Tenant-Slug') || '').trim().toLowerCase();

  if (env.DB && (host || slugHeader)) {
    try {
      const row = await env.DB.prepare(
        `SELECT id, slug, domain, name, trust_reg_number, urn_80g,
                theme_indigo, theme_saffron, theme_gold, fcra_active
         FROM tenants
         WHERE domain = ? OR slug = ?
         LIMIT 1`
      )
        .bind(host, slugHeader)
        .first<{
          id: string;
          slug: string;
          domain: string;
          name: string;
          trust_reg_number: string;
          urn_80g: string;
          theme_indigo: string;
          theme_saffron: string;
          theme_gold: string;
          fcra_active: number;
        }>();

      if (row) {
        return {
          id: row.id,
          slug: row.slug,
          domain: row.domain,
          name: row.name,
          trustRegNumber: row.trust_reg_number,
          urn80g: row.urn_80g,
          themeIndigo: row.theme_indigo,
          themeSaffron: row.theme_saffron,
          themeGold: row.theme_gold,
          fcraActive:
            row.fcra_active === 1 || (env.FCRA_ACTIVE || 'false').toLowerCase() === 'true',
        };
      }
    } catch {
      // Fallback to default tenant if migration 0003 hasn't been applied yet
    }
  }

  return {
    ...DEFAULT_TENANT,
    fcraActive: (env.FCRA_ACTIVE || 'false').toLowerCase() === 'true',
  };
}

export async function recordAuditLog(
  env: Env,
  params: {
    tenantId?: string;
    actorEmail: string;
    actorRole: string;
    action: string;
    targetResource: string;
    details?: unknown;
  }
): Promise<void> {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      `INSERT INTO audit_logs (tenant_id, actor_email, actor_role, action, target_resource, details_json)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        params.tenantId || 'igs-primary',
        params.actorEmail,
        params.actorRole,
        params.action,
        params.targetResource,
        params.details ? JSON.stringify(params.details) : null
      )
      .run();
  } catch {
    // Non-blocking if audit table is pending migration
  }
}
