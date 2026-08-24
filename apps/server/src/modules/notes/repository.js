export function createNotesRepository() {
  return {
    async list(db, cursor, limit) {
      if (cursor) {
        return db.query(
          'SELECT id, title, content, created_at, updated_at FROM notes_data WHERE created_at < ? OR (created_at = ? AND id < ?) ORDER BY created_at DESC, id DESC LIMIT ?',
          [cursor.createdAt, cursor.createdAt, cursor.id, limit],
        );
      }
      return db.query(
        'SELECT id, title, content, created_at, updated_at FROM notes_data ORDER BY created_at DESC, id DESC LIMIT ?',
        [limit],
      );
    },
    async find(db, id) {
      const rows = await db.query('SELECT id, title, content, created_at, updated_at FROM notes_data WHERE id = ?', [id]);
      return rows[0] ?? null;
    },
    async create(db, note) {
      const result = await db.run(
        'INSERT INTO notes_data (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)',
        [note.title, note.content, note.createdAt, note.updatedAt],
      );
      return this.find(db, result.lastInsertId);
    },
    async update(db, id, note) {
      const result = await db.run(
        'UPDATE notes_data SET title = ?, content = ?, updated_at = ? WHERE id = ?',
        [note.title, note.content, note.updatedAt, id],
      );
      return result.changes ? this.find(db, id) : null;
    },
    async remove(db, id) {
      const result = await db.run('DELETE FROM notes_data WHERE id = ?', [id]);
      return result.changes > 0;
    },
  };
}
