-- Core configuration storage. Values containing credentials must use core/crypto before persistence.
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  is_encrypted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
