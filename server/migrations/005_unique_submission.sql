-- Older repeats stay as leads; only their repeated id is cleared.
UPDATE leads SET submission_id = NULL
WHERE id NOT IN (SELECT MIN(id) FROM leads GROUP BY submission_id);

CREATE UNIQUE INDEX leads_submission_id ON leads (submission_id);