PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS repair_status_config (
  id TEXT PRIMARY KEY,
  label_fr TEXT NOT NULL,
  label_en TEXT NOT NULL,
  label_ar TEXT NOT NULL,
  workflow_state TEXT NOT NULL CHECK (workflow_state IN ('open','in_progress','resolved')),
  color TEXT NOT NULL DEFAULT '#087f88' CHECK (color GLOB '#[0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f][0-9A-Fa-f]'),
  allowed_roles_json TEXT NOT NULL DEFAULT '["technician","quality","community","admin"]',
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO repair_status_config(id,label_fr,label_en,label_ar,workflow_state,color,allowed_roles_json,enabled,position) VALUES
  ('open','À traiter','To do','قيد المعالجة','open','#805900','["technician","quality","community","admin"]',1,10),
  ('in_progress','En cours','In progress','قيد الإنجاز','in_progress','#175b91','["technician","quality","community","admin"]',1,20),
  ('resolved','Résolu','Resolved','تم الحل','resolved','#17633c','["technician","quality","community","admin"]',1,30);

ALTER TABLE repair_tickets ADD COLUMN status_config_id TEXT REFERENCES repair_status_config(id);
UPDATE repair_tickets SET status_config_id=status WHERE status_config_id IS NULL;

CREATE INDEX IF NOT EXISTS repair_status_config_enabled_position ON repair_status_config(enabled,position,id);
