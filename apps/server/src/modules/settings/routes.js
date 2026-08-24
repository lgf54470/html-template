/**
 * Settings routes — GET/PUT/DELETE /api/settings.
 */

import { getAllSettings, getSetting, setSetting, deleteSetting, getSettingsByDomain } from './service.js';
import { ok, fail } from '../../core/http/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'settings' });

export function registerSettingsRoutes(app) {
  // GET /api/settings — list all
  app.get('/api/settings', async (c) => {
    try {
      const domain = c.req.query('domain');
      const rows = domain ? await getSettingsByDomain(domain) : await getAllSettings();
      return ok(c, rows);
    } catch (err) {
      if (err.code && err.status) return fail(c, err.code, err.message, err.status);
      log.error('failed to list settings', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list settings', 500);
    }
  });

  // GET /api/settings/:key
  app.get('/api/settings/:key', async (c) => {
    try {
      const key = c.req.param('key');
      const row = await getSetting(key);
      if (!row) return fail(c, 'SETTINGS_KEY_NOT_FOUND', `Setting "${key}" not found`, 404);
      return ok(c, row);
    } catch (err) {
      log.error('failed to get setting', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to get setting', 500);
    }
  });

  // PUT /api/settings/:key
  app.put('/api/settings/:key', async (c) => {
    try {
      const key = c.req.param('key');
      const body = await c.req.json();
      const result = await setSetting(key, String(body.value ?? ''), body.isEncrypted ? 1 : 0);
      return ok(c, result);
    } catch (err) {
      if (err.code && err.status) return fail(c, err.code, err.message, err.status);
      log.error('failed to set setting', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to set setting', 500);
    }
  });

  // DELETE /api/settings/:key
  app.delete('/api/settings/:key', async (c) => {
    try {
      const key = c.req.param('key');
      await deleteSetting(key);
      return ok(c, { deleted: true });
    } catch (err) {
      if (err.code && err.status) return fail(c, err.code, err.message, err.status);
      log.error('failed to delete setting', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to delete setting', 500);
    }
  });

  log.info('settings routes registered');
}