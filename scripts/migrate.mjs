/**
 * Migration Runner — applies pending migrations to the database.
 *
 * Usage: node scripts/migrate.mjs
 */

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

// Load .env
try {
  const envPath = resolve(ROOT, '.env');
  if (existsSync(envPath)) {
    const envContent = readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const value = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
      if (!process.env[key]) process.env[key] = value;
    }
  }
} catch (err) {
  console.log('No .env file found, using existing environment variables.');
}

async function main() {
  const { getDb } = await import('../apps/server/src/core/adapters/db/index.js');
  const db = await getDb();

  // Ensure migrations tracking table
  await db.run(`CREATE TABLE IF NOT EXISTS _migrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    applied_at INTEGER NOT NULL DEFAULT (unixepoch())
  )`);

  // Get applied migrations
  const applied = await db.query('SELECT name FROM _migrations ORDER BY id');
  const appliedSet = new Set(applied.map(r => r.name));

  // Get all migration files
  const migrationsDir = resolve(ROOT, 'db/migrations');
  if (!existsSync(migrationsDir)) {
    console.log('No migrations directory found.');
    return;
  }

  const files = readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  let appliedCount = 0;
  for (const file of files) {
    if (appliedSet.has(file)) continue;

    console.log(`  Applying: ${file}`);
    const sql = readFileSync(resolve(migrationsDir, file), 'utf-8');

    // Split by statement (naive; works for simple CREATE/INSERT)
    const statements = sql
      .split(/;\s*\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      await db.run(stmt);
    }

    await db.run('INSERT INTO _migrations (name) VALUES (?)', [file]);
    appliedCount++;
  }

  console.log(`✅ Migrations complete: ${appliedCount} applied`);
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});