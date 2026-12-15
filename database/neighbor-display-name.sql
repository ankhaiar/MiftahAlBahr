-- Add display names to existing resident accounts.
ALTER TABLE repair_neighbors ADD COLUMN display_name TEXT NOT NULL DEFAULT '';
