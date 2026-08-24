/**
 * Notes routes — GET/POST /api/notes, GET/PUT/DELETE /api/notes/:id.
 */

import { getNotes, getNote, addNote, editNote, removeNote } from './service.js';
import { ok, fail } from '../../core/http/index.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'notes' });

export function registerNotesRoutes(app) {
  app.get('/api/notes', async (c) => {
    try {
      const cursor = c.req.query('cursor') ? parseInt(c.req.query('cursor'), 10) : null;
      const limit = parseInt(c.req.query('limit') || '20', 10);
      const result = await getNotes(cursor, Math.min(limit, 100));
      return ok(c, result);
    } catch (err) {
      log.error('failed to list notes', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to list notes', 500);
    }
  });

  app.get('/api/notes/:id', async (c) => {
    try {
      const note = await getNote(parseInt(c.req.param('id'), 10));
      return ok(c, note);
    } catch (err) {
      if (err.status) return fail(c, err.code, err.message, err.status);
      throw err;
    }
  });

  app.post('/api/notes', async (c) => {
    try {
      const body = await c.req.json();
      if (!body.title && !body.content) {
        return fail(c, 'VALIDATION_ERROR', 'title or content is required', 400);
      }
      const note = await addNote(body);
      return ok(c, note, 201);
    } catch (err) {
      log.error('failed to create note', err, { traceId: c.get('traceId') });
      return fail(c, 'INTERNAL_ERROR', 'Failed to create note', 500);
    }
  });

  app.put('/api/notes/:id', async (c) => {
    try {
      const id = parseInt(c.req.param('id'), 10);
      const body = await c.req.json();
      await editNote(id, body);
      return ok(c, { id, updated: true });
    } catch (err) {
      if (err.status) return fail(c, err.code, err.message, err.status);
      throw err;
    }
  });

  app.delete('/api/notes/:id', async (c) => {
    try {
      const id = parseInt(c.req.param('id'), 10);
      await removeNote(id);
      return ok(c, { id, deleted: true });
    } catch (err) {
      if (err.status) return fail(c, err.code, err.message, err.status);
      throw err;
    }
  });

  log.info('notes routes registered');
}