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
