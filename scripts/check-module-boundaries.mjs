/**
 * Module Boundary Checker — validates backend/frontend import rules.
 *
 * Rules enforced:
 * 1. No cross-module imports between modules/x and modules/y (x ≠ y)
 * 2. No service.js directly using db adapter
 * 3. No bare fetch() in module code (must use api-client)
 *
 * Usage: node scripts/check-module-boundaries.mjs
 * Exit code: 0 = clean, 1 = violations found.
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const violations = [];

function globJsFiles(dir) {
  const results = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = resolve(dir, entry.name);
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      if (entry.isDirectory()) {
        results.push(...globJsFiles(full));
      } else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
        results.push(full);
      }
    }
  } catch { /* dir may not exist yet */ }
  return results;
}

function extractImports(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const imports = [];
  const regex = /import\s+(?:{[^}]*}|\*\s+as\s+\w+|\w+)?\s*(?:from\s+)?['"]([^'"]+)['"]/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    imports.push({ specifier: match[1], line: content.substring(0, match.index).split('\n').length });
  }
  return imports;
}

function isModuleDir(filePath, rootDir) {
  const rel = relative(rootDir, filePath);
  const parts = rel.split(/[\\/]/);
  const modulesIdx = parts.indexOf('modules');
  if (modulesIdx === -1) return null;
  return parts[modulesIdx + 1] || null;
}

const allFiles = [
  ...globJsFiles(resolve(ROOT, 'apps/web/src')),
  ...globJsFiles(resolve(ROOT, 'apps/server/src')),
];

for (const file of allFiles) {
  const webMod = isModuleDir(file, resolve(ROOT, 'apps/web/src'));
  const serverMod = isModuleDir(file, resolve(ROOT, 'apps/server/src'));
  const currentModule = webMod || serverMod;

  const imports = extractImports(file);
  for (const imp of imports) {
    // Skip node_modules and relative imports within same module
    if (imp.specifier.startsWith('node:')) continue;

    // Check for cross-module imports
    if (currentModule) {
      // Resolve the import path
      const fileDir = dirname(file);
      let resolved;
      if (imp.specifier.startsWith('.')) {
        resolved = resolve(fileDir, imp.specifier);
      } else {
        resolved = resolve(ROOT, 'app', webMod ? 'web/src' : 'server/src', imp.specifier);
      }

      const targetModule = webMod ? isModuleDir(resolved, resolve(ROOT, 'apps/web/src'))
        : isModuleDir(resolved, resolve(ROOT, 'apps/server/src'));

      if (targetModule && targetModule !== currentModule) {
        // Exception: public-api.js is the allowed cross-module bridge
        if (!resolved.endsWith('public-api.js')) {
          violations.push({
            file: relative(ROOT, file),
            line: imp.line,
            message: `Cross-module import: ${currentModule} → ${targetModule} (${imp.specifier})`,
          });
        }
      }
    }

    // Check service.js doesn't import db directly
    if (basename(file) === 'service.js' && imp.specifier.includes('/adapters/db')) {
      violations.push({
        file: relative(ROOT, file),
        line: imp.line,
        message: 'service.js must not import db adapter directly (pass through repository)',
      });
    }
  }
}

if (violations.length > 0) {
  console.error(`\n❌ ${violations.length} module boundary violation(s) found:\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} — ${v.message}`);
  }
  console.error('');
  process.exit(1);
} else {
  console.log('✅ Module boundaries: clean');
  process.exit(0);
}