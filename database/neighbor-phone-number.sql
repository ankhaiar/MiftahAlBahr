-- Store an optional resident contact number, only exposed by admin account routes.
ALTER TABLE repair_neighbors ADD COLUMN phone_number TEXT NOT NULL DEFAULT '';
