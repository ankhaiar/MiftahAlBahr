CREATE TABLE IF NOT EXISTS repair_ticket_references (
  ticket_id TEXT PRIMARY KEY REFERENCES repair_tickets(id) ON DELETE CASCADE,
  public_reference TEXT NOT NULL UNIQUE,
  month_year TEXT NOT NULL,
  sequence_number INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(month_year, sequence_number)
);

CREATE TABLE IF NOT EXISTS repair_ticket_reference_counters (
  month_year TEXT PRIMARY KEY,
  last_sequence INTEGER NOT NULL
);

WITH numbered_tickets AS (
  SELECT
    id,
    COALESCE(strftime('%m%Y', created_at), strftime('%m%Y', 'now')) AS month_year,
    ROW_NUMBER() OVER (
      PARTITION BY COALESCE(strftime('%m%Y', created_at), strftime('%m%Y', 'now'))
      ORDER BY created_at, id
    ) AS sequence_number
  FROM repair_tickets
)
INSERT OR IGNORE INTO repair_ticket_references(ticket_id, public_reference, month_year, sequence_number)
SELECT
  id,
  month_year || printf('%05d', sequence_number),
  month_year,
  sequence_number
FROM numbered_tickets;

INSERT OR IGNORE INTO repair_ticket_reference_counters(month_year, last_sequence)
SELECT month_year, MAX(sequence_number)
FROM repair_ticket_references
GROUP BY month_year;
