-- Notes module tables (server-side schema).
-- Mirrors the schema defined in the web-side schema.sql.

CREATE TABLE IF NOT EXISTS notes_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  content TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS notes_tags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS notes_data_tags (
  note_id INTEGER NOT NULL REFERENCES notes_data(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES notes_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (note_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_notes_data_created_at ON notes_data(created_at);
CREATE INDEX IF NOT EXISTS idx_notes_tags_name ON notes_tags(name);
CREATE INDEX IF NOT EXISTS idx_notes_data_tags_note ON notes_data_tags(note_id);