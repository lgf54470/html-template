/**
 * Settings service — read/write app_settings via repository.
 */

import * as repo from './repository.js';
import { Cache } from '../../core/cache/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'settings' });
const cache = new Cache(60_000);

const ALL_SETTINGS_KEY = '__all__';

// SEC-007: Protected key prefixes — cannot be modified via settings API
const PROTECTED_PREFIXES = ['settings:auth:', 'settings:crypto:', 'settings:internal:'];

// SEC-012: Allowed domain prefixes for filtering — sensitive domains excluded
const ALLOWED_DOMAINS = ['settings:display', 'accounts'];

/**
 * Get all settings (with write-through cache).
 */
export async function getAllSettings() {
  const cached = cache.get(ALL_SETTINGS_KEY);
  if (cached) return cached;

  const rows = await repo.findAll();
  cache.set(ALL_SETTINGS_KEY, rows);
  return rows;
}

/**
 * Get a single setting by key — direct indexed lookup O(1).
 * PERF-002: Uses repo.findByKey (PRIMARY KEY index) instead of
 * loading all settings and doing O(n) Array.find().
 */
export async function getSetting(key) {
  return repo.findByKey(key);
}

/**
 * Set a setting value (upsert).
 */
export async function setSetting(key, value, isEncrypted = 0) {
  if (PROTECTED_PREFIXES.some(p => key.startsWith(p))) {
    throw { code: 'SETTINGS_PROTECTED_KEY', message: `Key "${key}" is protected and cannot be modified via API`, status: 403 };
  }
  const result = await repo.upsert(key, String(value), isEncrypted);
  cache.delete(ALL_SETTINGS_KEY);
  log.info('setting updated', { key });
  return result;
}

/**
 * Delete a setting.
 */
export async function deleteSetting(key) {
  if (PROTECTED_PREFIXES.some(p => key.startsWith(p))) {
    throw { code: 'SETTINGS_PROTECTED_KEY', message: `Key "${key}" is protected and cannot be deleted via API`, status: 403 };
  }
  await repo.remove(key);
  cache.delete(ALL_SETTINGS_KEY);
  log.info('setting deleted', { key });
}

/**
 * Get settings by domain prefix (e.g., 'settings:display').
 */
export async function getSettingsByDomain(domain) {
  // SEC-012: Only allow querying by whitelisted domains
  if (!ALLOWED_DOMAINS.includes(domain)) {
    throw { code: 'SETTINGS_INVALID_DOMAIN', message: `Domain "${domain}" is not queryable`, status: 403 };
  }
  const all = await getAllSettings();
  return all.filter(r => r.key.startsWith(`${domain}:`));
}