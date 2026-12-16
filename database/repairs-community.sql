-- Run once against the existing Cloudflare D1 database miftah-repairs-db.
ALTER TABLE repair_neighbors ADD COLUMN is_community INTEGER NOT NULL DEFAULT 0 CHECK (is_community IN (0,1));
