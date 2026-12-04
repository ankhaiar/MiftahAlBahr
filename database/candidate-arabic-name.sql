-- Execute once in Cloudflare D1 miftah-vote-db before deploying the new Vote Worker.
ALTER TABLE candidates ADD COLUMN display_name_ar TEXT;
-- Optional example for an exact matching name; review the result before applying.
-- UPDATE candidates SET display_name_ar='غزلان' WHERE lower(trim(display_name))='ghizlane';
