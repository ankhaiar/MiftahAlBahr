-- Dedicated Cloudflare D1 schema for resident repair tickets.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS repair_neighbors (
  id TEXT PRIMARY KEY,
  building TEXT NOT NULL,
  apartment TEXT NOT NULL,
  phone_number TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  code_salt TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  is_quality INTEGER NOT NULL DEFAULT 0 CHECK (is_quality IN (0,1)),
  is_community INTEGER NOT NULL DEFAULT 0 CHECK (is_community IN (0,1)),
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(building, apartment)
);
CREATE TABLE IF NOT EXISTS repair_staff (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('technician','admin')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS repair_sessions (
  token_hash TEXT PRIMARY KEY,
  user_type TEXT NOT NULL CHECK (user_type IN ('neighbor','staff')),
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_repair_sessions_expiry ON repair_sessions(expires_at);

CREATE TABLE IF NOT EXISTS repair_tickets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  building TEXT NOT NULL,
  apartment TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved')),
  created_by_type TEXT NOT NULL,
  created_by_id TEXT NOT NULL,
  created_by_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT,
  resolution_review TEXT NOT NULL DEFAULT 'pending' CHECK (resolution_review IN ('pending','confirmed','rejected')),
  resolution_reviewed_at TEXT,
  resolution_reviewed_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_repair_tickets_unit ON repair_tickets(building, apartment, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_repair_tickets_status ON repair_tickets(status, updated_at DESC);


CREATE TABLE IF NOT EXISTS repair_ticket_references (
  ticket_id TEXT PRIMARY KEY REFERENCES repair_tickets(id) ON DELETE CASCADE,
  public_reference TEXT NOT NULL UNIQUE,
  month_year TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(month_year, sequence_number)
);
CREATE TABLE IF NOT EXISTS repair_ticket_reference_counters (
  month_year TEXT PRIMARY KEY,
  last_sequence INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS repair_comments (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES repair_tickets(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  author_type TEXT NOT NULL,
  author_id TEXT NOT NULL,
  author_role TEXT NOT NULL,
  author_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_repair_comments_ticket ON repair_comments(ticket_id, created_at);

CREATE TABLE IF NOT EXISTS repair_photos (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES repair_tickets(id) ON DELETE CASCADE,
  comment_id TEXT REFERENCES repair_comments(id) ON DELETE CASCADE,
  cloudinary_public_id TEXT NOT NULL UNIQUE,
  byte_size INTEGER NOT NULL,
  created_by_type TEXT NOT NULL,
  created_by_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_repair_photos_ticket ON repair_photos(ticket_id, comment_id);

CREATE TABLE IF NOT EXISTS repair_login_attempts (
  identity TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS repair_audit_log (
  id TEXT PRIMARY KEY,
  actor_type TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_name TEXT NOT NULL,
  action TEXT NOT NULL,
  ticket_id TEXT,
  details TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS repair_login_activity (
  id TEXT PRIMARY KEY,
  session_hash TEXT NOT NULL UNIQUE,
  user_type TEXT NOT NULL CHECK (user_type IN ('neighbor','staff')),
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL DEFAULT '',
  user_role TEXT NOT NULL DEFAULT '',
  building TEXT NOT NULL DEFAULT '',
  apartment TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  login_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  logged_out_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_repair_login_activity_date ON repair_login_activity(login_at DESC);
CREATE INDEX IF NOT EXISTS idx_repair_login_activity_user ON repair_login_activity(user_type,user_id,login_at DESC);
