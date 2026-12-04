-- Miftah Al Bahr - Cloudflare D1 schema v1
-- Run once in D1 Console. No personal information is seeded.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS commissions (
 id TEXT PRIMARY KEY,
 label_fr TEXT NOT NULL,
 label_en TEXT NOT NULL,
 label_ar TEXT NOT NULL,
 seats INTEGER NOT NULL DEFAULT 4 CHECK(seats = 4)
);
CREATE TABLE IF NOT EXISTS candidates (
 id TEXT PRIMARY KEY,
 commission_id TEXT NOT NULL REFERENCES commissions(id),
 full_name TEXT NOT NULL,
 display_name TEXT NOT NULL,
 building TEXT,
 apartment TEXT,
 motivation TEXT,
 source TEXT NOT NULL CHECK(source IN ('proposed','volunteer')),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','withdrawn')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 reviewed_at TEXT,
 reviewed_by TEXT
);
CREATE INDEX IF NOT EXISTS idx_candidates_commission_status ON candidates(commission_id,status);

CREATE TABLE IF NOT EXISTS voters (
 id TEXT PRIMARY KEY,
 owner_reference_hash TEXT NOT NULL UNIQUE,
 verified_at TEXT,
 eligibility_status TEXT NOT NULL DEFAULT 'pending' CHECK(eligibility_status IN ('pending','verified','revoked')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS ballots (
 id TEXT PRIMARY KEY,
 voter_id TEXT NOT NULL REFERENCES voters(id),
 commission_id TEXT NOT NULL REFERENCES commissions(id),
 submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE(voter_id,commission_id)
);
CREATE TABLE IF NOT EXISTS ballot_choices (
 ballot_id TEXT NOT NULL REFERENCES ballots(id) ON DELETE CASCADE,
 candidate_id TEXT NOT NULL REFERENCES candidates(id),
 PRIMARY KEY(ballot_id,candidate_id)
);
CREATE TABLE IF NOT EXISTS election_settings (
 key TEXT PRIMARY KEY,
 value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_logs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 actor_id TEXT NOT NULL,
 action TEXT NOT NULL,
 target_type TEXT NOT NULL,
 target_id TEXT,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO commissions(id,label_fr,label_en,label_ar,seats) VALUES
 ('legal','Commission juridique','Legal affairs committee','لجنة الشؤون القانونية',4),
 ('fence','Commission d’étude de la clôture de la résidence','Residence perimeter fencing study committee','لجنة دراسة تسوير محيط الإقامة',4),
 ('quality','Commission de contrôle qualité','Quality monitoring committee','لجنة مراقبة الجودة',4);
INSERT OR IGNORE INTO election_settings(key,value) VALUES ('phase','preparation');
-- Candidate records are intentionally not preloaded as verified applicants.
-- Proposed names can be added after the administrator reviews the list.
