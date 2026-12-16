-- Run once against the existing Cloudflare D1 database miftah-repairs-db.
ALTER TABLE repair_neighbors ADD COLUMN is_quality INTEGER NOT NULL DEFAULT 0 CHECK (is_quality IN (0,1));
ALTER TABLE repair_tickets ADD COLUMN resolution_review TEXT NOT NULL DEFAULT 'pending' CHECK (resolution_review IN ('pending','confirmed','rejected'));
ALTER TABLE repair_tickets ADD COLUMN resolution_reviewed_at TEXT;
ALTER TABLE repair_tickets ADD COLUMN resolution_reviewed_by TEXT;
