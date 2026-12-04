-- Cloudflare D1: miftah-vote-db
-- Existing voters, ballots and ballot_choices tables must already exist.
-- One ballot per apartment (HMAC-based voter ID) and commission is enforced
-- by UNIQUE(voter_id,commission_id) on ballots.
-- Prevent more than 4 choices for any ballot, even outside the Worker.
CREATE TRIGGER IF NOT EXISTS ballot_max_four_choices
BEFORE INSERT ON ballot_choices
WHEN (SELECT COUNT(*) FROM ballot_choices WHERE ballot_id=NEW.ballot_id)>=4
BEGIN
 SELECT RAISE(ABORT,'MAX_FOUR_CHOICES');
END;
CREATE TRIGGER IF NOT EXISTS ballot_candidate_same_commission
BEFORE INSERT ON ballot_choices
WHEN NOT EXISTS (
 SELECT 1 FROM ballots b JOIN candidates c ON c.id=NEW.candidate_id
 WHERE b.id=NEW.ballot_id AND b.commission_id=c.commission_id AND c.status='approved'
)
BEGIN
 SELECT RAISE(ABORT,'INVALID_CANDIDATE_COMMISSION');
END;
