-- International Gaudiya Sangha (gaudiyasangha.org)
-- Digital Prasadam Queue & Live Token Board Schema

CREATE TABLE IF NOT EXISTS prasadam_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_number TEXT NOT NULL UNIQUE,
  branch_slug TEXT NOT NULL,
  batch_time TEXT NOT NULL,
  devotee_name TEXT NOT NULL,
  guest_count INTEGER NOT NULL DEFAULT 1 CHECK (guest_count >= 1 AND guest_count <= 10),
  is_priority_senior INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING', 'SERVING', 'SERVED')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_prasadam_branch ON prasadam_tokens(branch_slug, created_at);

CREATE TABLE IF NOT EXISTS prasadam_board_state (
  branch_slug TEXT PRIMARY KEY,
  now_serving_batch TEXT NOT NULL DEFAULT 'Batch A • 12:30 PM Raj Bhoga',
  now_serving_range TEXT NOT NULL DEFAULT 'Tokens 101 – 140',
  estimated_wait_mins INTEGER NOT NULL DEFAULT 10,
  plates_served_today INTEGER NOT NULL DEFAULT 420,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
