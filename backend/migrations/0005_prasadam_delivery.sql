-- International Gaudiya Sangha (gaudiyasangha.org)
-- Home-Delivery Mahaprasadam Orders & Live Tracking Schema

CREATE TABLE IF NOT EXISTS prasadam_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_code TEXT NOT NULL UNIQUE,
  branch_slug TEXT NOT NULL,
  prasadam_box TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 20),
  devotee_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  delivery_address TEXT NOT NULL,
  city TEXT NOT NULL,
  pincode TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'RECEIVED' CHECK (
    status IN ('RECEIVED', 'OFFERED_AT_ALTAR', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED')
  ),
  courier_note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_prasadam_orders_code ON prasadam_orders(order_code);
