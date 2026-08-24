/**
 * Style Literal Checker — scans CSS/JS files for hardcoded color/radius/spacing values.
 *
 * Violations flagged:
 * - Hex colors (#xxx, #xxxxxx) that aren't in a comment
 * - Literal px values in border-radius, padding, margin, gap without var(--...)
 *
 * Usage: node scripts/check-style-literals.mjs
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const violations = [];

function globFiles(dir, exts) {
  const results = [];
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = resolve(dir, entry.name);
      if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue;
      if (entry.isDirectory()) {
        results.push(...globFiles(full, exts));
      } else if (exts.some(e => entry.name.endsWith(e))) {
        results.push(full);
      }
    }
  } catch { /* ignore */ }
  return results;
}

// For a given set of CSS files, check for violations
function checkCSSFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const relPath = relative(ROOT, filePath);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNo = i + 1;
    // Skip comments
    if (line.trim().startsWith('/*')) continue;

    // Check for hex colors (3, 4, 6, 8 digit hex)
    const hexMatch = line.match(/#[0-9a-fA-F]{3,8}\b/);
    if (hexMatch) {
      // Allow in JS template strings that are setting data- attributes or comments
      if (filePath.endsWith('.css') || filePath.endsWith('tokens.css')) {
        // tokens.css contains the variable definitions themselves - allowed
        if (basename(filePath) === 'tokens.css') continue;
      }
      violations.push({ file: relPath, line: lineNo, message: `Hardcoded hex color: ${hexMatch[0]} — use a CSS variable` });
    }

    // Check for literal px spacing (not inside var(), not 0px, not negative sr-only)
    if (line.includes('sr-only') || line.includes('-1px')) continue;
    const pxProps = ['border-radius', 'padding', 'margin', 'gap'];
    for (const prop of pxProps) {
      const regex = new RegExp(`\\b${prop}\\s*:\\s*(?!.*(?:var\\(|0(?:\\s|;|$))).*[1-9]\\d*px`);
      if (regex.test(line)) {
        violations.push({ file: relPath, line: lineNo, message: `Literal px value in ${prop} — use var(--space-*) or var(--radius) etc.` });
      }
    }
  }
}

const cssFiles = globFiles(resolve(ROOT, 'apps/web/src/shared/styles'), ['.css']);
for (const file of cssFiles) {
  checkCSSFile(file);
}

if (violations.length > 0) {
  console.error(`\n❌ ${violations.length} style literal violation(s) found:\n`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} — ${v.message}`);
  }
  console.error('');
  process.exit(1);
} else {
  console.log('✅ Style literals: clean');
  process.exit(0);
}