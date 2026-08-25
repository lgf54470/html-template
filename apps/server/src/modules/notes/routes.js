/**
 * notes 模块 routes —— 仅参数校验 + 调用 service。
 *
 * 注意：/tags 子路由必须先于 /:id 注册，避免被当作笔记 id 匹配。
 */

import { Hono } from 'hono';
import { ok } from '../../core/http/response.js';
import {
  readBody,
  requiredString,
  optionalString,
  optionalStringArray,
  optionalPositiveInt,
  encodeCursor,
  decodeCursor,
} from '../../core/http/validate.js';

export function createNotesRoutes({ service, logger }) {
  const app = new Hono();

  // ---------- 标签子路由（先注册） ----------

  app.get('/tags', async (c) => {
    const cursor = decodeCursor(c.req.query('cursor'));
    const limit = optionalPositiveInt(c.req.query('limit'), 'limit', { fallback: 50, max: 100 });
    const { items, nextCursor } = await service.listTags({ cursor, limit });
    return ok(c, { items, nextCursor: nextCursor ? encodeCursor(nextCursor) : null });
  });

  app.post('/tags', async (c) => {
    const traceId = c.get('traceId');
    const body = await readBody(c);
    const name = requiredString(body?.name, 'name', { max: 50 });
    const tag = await service.createTag({ name }, { traceId });
    logger.info('tag created via api', { tagId: tag.id, traceId });
    return ok(c, tag, 201);
  });

  app.put('/tags/:id', async (c) => {
    const traceId = c.get('traceId');
    const id = c.req.param('id');
    const body = await readBody(c);
    const name = requiredString(body?.name, 'name', { max: 50 });
    const tag = await service.updateTag(id, { name }, { traceId });
    logger.info('tag updated via api', { tagId: id, traceId });
    return ok(c, tag);
  });

  app.delete('/tags/:id', async (c) => {
    const traceId = c.get('traceId');
    const id = c.req.param('id');
    await service.deleteTag(id, { traceId });
    logger.info('tag deleted via api', { tagId: id, traceId });
    return ok(c, { id });
  });

  // ---------- 笔记 ----------

  app.get('/', async (c) => {
    const cursor = decodeCursor(c.req.query('cursor'));
    const limit = optionalPositiveInt(c.req.query('limit'), 'limit', { fallback: 20, max: 100 });
    const tagId = c.req.query('tag_id') || null;
    const { items, nextCursor } = await service.listNotes({ cursor, limit, tagId });
    return ok(c, { items, nextCursor: nextCursor ? encodeCursor(nextCursor) : null });
  });

  app.post('/', async (c) => {
    const traceId = c.get('traceId');
    const body = await readBody(c);
    const title = requiredString(body?.title, 'title', { max: 200 });
    const content = optionalString(body?.content, 'content', { max: 100_000 });
    const tagIds = optionalStringArray(body?.tagIds, 'tagIds');
    const note = await service.createNote({ title, content, tagIds }, { traceId });
    logger.info('note created via api', { noteId: note.id, traceId });
    return ok(c, note, 201);
  });

  app.get('/:id', async (c) => {
    const note = await service.getNote(c.req.param('id'));
    return ok(c, note);
  });

  app.put('/:id', async (c) => {
    const traceId = c.get('traceId');
    const id = c.req.param('id');
    const body = await readBody(c);
    const title = requiredString(body?.title, 'title', { max: 200 });
    const content = optionalString(body?.content, 'content', { max: 100_000 });
    const tagIds = optionalStringArray(body?.tagIds, 'tagIds');
    const note = await service.updateNote(id, { title, content, tagIds }, { traceId });
    logger.info('note updated via api', { noteId: id, traceId });
    return ok(c, note);
  });

  app.delete('/:id', async (c) => {
    const traceId = c.get('traceId');
    const id = c.req.param('id');
    await service.deleteNote(id, { traceId });
    logger.info('note deleted via api', { noteId: id, traceId });
    return ok(c, { id });
  });

  return app;
}
