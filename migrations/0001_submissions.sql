CREATE TABLE submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  host TEXT NOT NULL UNIQUE,
  url TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at INTEGER NOT NULL,
  reviewed_at INTEGER,
  category TEXT CHECK (category IN ('ministry', 'service', 'constitutional', 'province')),
  verified TEXT CHECK (verified IN ('http', 'dns')),
  name_en TEXT,
  name_ne TEXT,
  desc_en TEXT,
  desc_ne TEXT
);

CREATE INDEX submissions_status ON submissions (status, created_at);

CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

CREATE INDEX rate_limits_reset ON rate_limits (reset_at);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
