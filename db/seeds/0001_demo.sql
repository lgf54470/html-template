INSERT INTO notes_data (title, content, created_at, updated_at)
SELECT 'Welcome', 'This is a local demo note.', strftime('%s','now') * 1000, strftime('%s','now') * 1000
WHERE NOT EXISTS (SELECT 1 FROM notes_data WHERE title = 'Welcome');
