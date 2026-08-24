/**
 * App module registry — the ONLY place that knows about all modules.
 * Builds the registry from each module's own module.config.js (AGENTS.md § 4).
 */

import { MODULE_IDS } from '../../../packages/contracts/module-ids.js';

/** @type {Array} */
export const moduleRegistry = [
  (await import('./modules/auth/module.config.js')).default,
  (await import('./modules/dashboard/module.config.js')).default,
  (await import('./modules/notes/module.config.js')).default,
  (await import('./modules/chat/module.config.js')).default,
  (await import('./modules/settings/module.config.js')).default,
];