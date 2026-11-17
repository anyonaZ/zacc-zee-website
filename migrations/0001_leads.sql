-- Leads from the website: project briefs and AI readiness checks.
-- Kept 12 months (proposed in the privacy notice), then deleted by the function itself.
CREATE TABLE IF NOT EXISTS leads (
  id           TEXT PRIMARY KEY,
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  kind         TEXT NOT NULL,             -- brief | readiness
  name         TEXT,
  email        TEXT NOT NULL,
  phone        TEXT,
  contact_pref TEXT,
  company      TEXT,
  project      TEXT,                      -- the project's working name, if given
  summary      TEXT,                      -- one line for quick reading in the dashboard
  payload      TEXT NOT NULL,             -- every answer, as JSON
  page         TEXT,                      -- the page the form was sent from
  emailed      INTEGER NOT NULL DEFAULT 0 -- 1 once the email to ZaccZee went out
);
CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);

-- Sends per visitor, to stop floods. Only a salted hash of the address is kept, for one day.
CREATE TABLE IF NOT EXISTS lead_hits (
  ip_hash TEXT NOT NULL,
  at      TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS lead_hits_ip ON lead_hits (ip_hash, at);
