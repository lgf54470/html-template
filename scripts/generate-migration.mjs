/**
 * Migration Generator — collects schema.sql from all backend modules
 * and writes a numbered migration file.
 *
 * Usage: node scripts/generate-migration.mjs <description>
 */

import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, relative, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const description = process.argv[2];
if (!description) {
  console.error('Usage: node scripts/generate-migration.mjs <description>');
  process.exit(1);
}

// Find next migration number
const migrationsDir = resolve(ROOT, 'db/migrations');
if (!existsSync(migrationsDir)) mkdirSync(migrationsDir, { recursive: true });

const existing = readdirSync(migrationsDir)
  .filter(f => f.endsWith('.sql'))
  .map(f => parseInt(f.split('_')[0], 10))
  .filter(n => !isNaN(n));

const nextNum = existing.length > 0 ? Math.max(...existing) + 1 : 1;
const padded = String(nextNum).padStart(4, '0');
const slug = description.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const filename = `${padded}_${slug}.sql`;

// Collect schema from backend modules
const modulesDir = resolve(ROOT, 'apps/server/src/modules');
let schema = `-- Migration: ${padded}_${slug}\n-- Description: ${description}\n-- Generated: ${new Date().toISOString()}\n\n`;

if (existsSync(modulesDir)) {
  const moduleDirs = readdirSync(modulesDir, { withFileTypes: true })
    .filter(d => d.isDirectory());

  for (const d of moduleDirs) {
    const schemaFile = resolve(modulesDir, d.name, 'schema.sql');
    if (existsSync(schemaFile)) {
      schema += `\n-- ============================================================\n`;
      schema += `-- Module: ${d.name}\n`;
      schema += `-- ============================================================\n\n`;
      schema += readFileSync(schemaFile, 'utf-8');
      schema += '\n';
    }
  }
}

const outputPath = resolve(migrationsDir, filename);
writeFileSync(outputPath, schema);
console.log(`✅ Migration created: db/migrations/${filename}`);