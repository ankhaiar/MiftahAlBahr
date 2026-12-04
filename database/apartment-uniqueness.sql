-- Run in D1 Console on miftah-vote-db.
-- Applies across all commissions, even when candidate names differ.
-- Does not remove any existing duplicates.
CREATE TRIGGER IF NOT EXISTS candidate_apartment_unique_insert
BEFORE INSERT ON candidates
WHEN NEW.status IN ('pending','approved')
AND EXISTS (
 SELECT 1 FROM candidates
 WHERE status IN ('pending','approved')
 AND lower(trim(building))=lower(trim(NEW.building))
 AND lower(trim(apartment))=lower(trim(NEW.apartment))
)
BEGIN
 SELECT RAISE(ABORT,'APARTMENT_ALREADY_REGISTERED');
END;
CREATE TRIGGER IF NOT EXISTS candidate_apartment_unique_update
BEFORE UPDATE OF building,apartment,status ON candidates
WHEN NEW.status IN ('pending','approved')
AND EXISTS (
 SELECT 1 FROM candidates
 WHERE id<>NEW.id AND status IN ('pending','approved')
 AND lower(trim(building))=lower(trim(NEW.building))
 AND lower(trim(apartment))=lower(trim(NEW.apartment))
)
BEGIN
 SELECT RAISE(ABORT,'APARTMENT_ALREADY_REGISTERED');
END;
