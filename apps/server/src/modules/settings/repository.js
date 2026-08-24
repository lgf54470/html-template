export function createSettingsRepository() {
  return {
    async find(db, key) {
      const rows = await db.query('SELECT key, value, is_encrypted, updated_at FROM app_settings WHERE key = ?', [key]);
      return rows[0] ?? null;
    },
    async save(db, key, value, isEncrypted = 0) {
      const timestamp = Math.floor(Date.now() / 1000);
      await db.run(
        'INSERT INTO app_settings (key, value, is_encrypted, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, is_encrypted = excluded.is_encrypted, updated_at = excluded.updated_at',
        [key, value, isEncrypted, timestamp],
      );
      return { key, value, isEncrypted, updatedAt: timestamp };
    },
  };
}
