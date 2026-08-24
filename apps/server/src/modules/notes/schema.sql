CREATE TABLE IF NOT EXISTS notes_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Supports ORDER BY created_at DESC, id DESC cursor pagination in notes.repository.js.
CREATE INDEX IF NOT EXISTS idx_notes_data_created_at_id ON notes_data (created_at DESC, id DESC);
