-- Run in Cloudflare D1 miftah-vote-db BEFORE deploying the updated Workers.
-- New votes only; existing ballots remain without voter identity.
CREATE TABLE IF NOT EXISTS voter_identity (
 voter_id TEXT PRIMARY KEY,
 full_name TEXT NOT NULL,
 building TEXT NOT NULL,
 apartment TEXT NOT NULL,
 disclosure_accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
