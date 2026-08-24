export const CORE_SCHEMA = `
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  is_encrypted INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);
`;

export async function ensureCoreSchema(db) {
  for (const statement of CORE_SCHEMA.split(';').map((item) => item.trim()).filter(Boolean)) {
    await db.run(statement, []);
  }
}
