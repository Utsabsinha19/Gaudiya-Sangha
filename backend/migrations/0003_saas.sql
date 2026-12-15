-- International Gaudiya Sangha (gaudiyasangha.org)
-- SaaS Multi-Tenant, Branch Overrides, and Immutable Audit Log Schema

CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  trust_reg_number TEXT NOT NULL,
  urn_80g TEXT NOT NULL,
  theme_indigo TEXT NOT NULL DEFAULT '#16264C',
  theme_saffron TEXT NOT NULL DEFAULT '#D96B27',
  theme_gold TEXT NOT NULL DEFAULT '#B88B3A',
  fcra_active INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO tenants (
  id, slug, domain, name, trust_reg_number, urn_80g
) VALUES (
  'igs-primary',
  'gaudiya-sangha',
  'gaudiyasangha.org',
  'International Gaudiya Sangha',
  'S/45218/1984-85 (12A & 80G Registered)',
  'AAATI0000AF20214'
);

CREATE TABLE IF NOT EXISTS branch_overrides (
  branch_slug TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'igs-primary',
  phone TEXT,
  contact_person TEXT,
  festival_notice TEXT,
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id TEXT NOT NULL DEFAULT 'igs-primary',
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_resource TEXT NOT NULL,
  details_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs(tenant_id, created_at);
