-- International Gaudiya Sangha (gaudiyasangha.org)
-- D1 (SQLite) Schema for Idempotent Donations, Webhook Deduplication, and Inquiries

CREATE TABLE IF NOT EXISTS donations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  idempotency_key TEXT NOT NULL UNIQUE,
  razorpay_order_id TEXT NOT NULL UNIQUE,
  razorpay_payment_id TEXT UNIQUE,
  seva_category TEXT NOT NULL,
  donor_type TEXT NOT NULL CHECK (donor_type IN ('INDIAN_INR', 'INTERNATIONAL_FCRA')),
  amount_inr INTEGER NOT NULL CHECK (amount_inr >= 100 AND amount_inr <= 1000000),
  donor_name TEXT NOT NULL,
  donor_email TEXT NOT NULL,
  donor_phone TEXT,
  donor_pan TEXT,
  status TEXT NOT NULL DEFAULT 'CREATED' CHECK (status IN ('CREATED', 'VERIFIED_CALLBACK', 'CAPTURED', 'FAILED')),
  receipt_number TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_donations_order_id ON donations(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_donations_status ON donations(status);

-- Atomic Webhook Deduplication Table (INSERT OR IGNORE on x-razorpay-event-id)
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  payload_json TEXT NOT NULL,
  processed_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Anti-Spam Verified Contact & International Wire Inquiries
CREATE TABLE IF NOT EXISTS inquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('GENERAL', 'SEVA', 'FCRA_WIRE', 'CENTER_VISIT')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  branch_slug TEXT,
  message TEXT NOT NULL,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
