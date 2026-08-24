-- Settings module: app_settings KV table.
-- This is the ONLY global configuration table.

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  is_encrypted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- Index for fast full-table load (cached at startup)
CREATE INDEX IF NOT EXISTS idx_app_settings_key ON app_settings(key);