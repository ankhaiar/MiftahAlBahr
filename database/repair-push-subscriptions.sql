CREATE TABLE IF NOT EXISTS repair_push_subscriptions (
  endpoint_hash TEXT PRIMARY KEY,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_type TEXT NOT NULL CHECK (user_type IN ('neighbor','staff')),
  user_id TEXT NOT NULL,
  user_role TEXT NOT NULL,
  building TEXT NOT NULL DEFAULT '',
  apartment TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT 'fr' CHECK (language IN ('fr','en','ar')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_repair_push_user ON repair_push_subscriptions(user_type,user_id);
CREATE INDEX IF NOT EXISTS idx_repair_push_building ON repair_push_subscriptions(building,user_role);
