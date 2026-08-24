import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';
import { AppError } from '../../core/http/errors.js';
import { createNotesRepository } from './repository.js';
import { decodeCursor, encodeCursor, parseNoteId, validateNoteInput } from './helpers.js';

export function createNotesService({ repository = createNotesRepository(), getDb, logger }) {
  return {
    async list(env, { cursor, limit = 20 }, traceId) {
      const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
      let decoded;
      try {
        decoded = decodeCursor(cursor);
      } catch {
        throw new AppError(ERROR_CODES.BAD_REQUEST, 'Invalid cursor', { status: 400 });
      }
      const rows = await repository.list(await getDb(env), decoded, safeLimit + 1);
      const hasMore = rows.length > safeLimit;
      const items = rows.slice(0, safeLimit);
      const last = items.at(-1);
      logger.info('notes listed', { count: items.length, traceId });
      return { items, nextCursor: hasMore && last ? encodeCursor({ createdAt: last.created_at, id: last.id }) : null };
    },
    async get(env, rawId, traceId) {
      let id;
      try { id = parseNoteId(rawId); } catch { throw new AppError(ERROR_CODES.BAD_REQUEST, 'Invalid note id', { status: 400 }); }
      const note = await repository.find(await getDb(env), id);
      if (!note) throw new AppError(ERROR_CODES.NOTES_NOT_FOUND, 'Note not found', { status: 404 });
      logger.info('note loaded', { noteId: note.id, traceId });
      return note;
    },
    async create(env, input, traceId) {
      let note;
      try { note = validateNoteInput(input); } catch { throw new AppError(ERROR_CODES.NOTES_INVALID_INPUT, 'Invalid note input', { status: 400 }); }
      const now = Date.now();
      const created = await repository.create(await getDb(env), { ...note, createdAt: now, updatedAt: now });
      logger.info('note created', { noteId: created?.id, traceId });
      return created;
    },
    async update(env, rawId, input, traceId) {
      let note;
      try { note = validateNoteInput(input); } catch { throw new AppError(ERROR_CODES.NOTES_INVALID_INPUT, 'Invalid note input', { status: 400 }); }
      let id;
      try { id = parseNoteId(rawId); } catch { throw new AppError(ERROR_CODES.BAD_REQUEST, 'Invalid note id', { status: 400 }); }
      const updated = await repository.update(await getDb(env), id, { ...note, updatedAt: Date.now() });
      if (!updated) throw new AppError(ERROR_CODES.NOTES_NOT_FOUND, 'Note not found', { status: 404 });
      logger.info('note updated', { noteId: updated.id, traceId });
      return updated;
    },
    async remove(env, rawId, traceId) {
      let id;
      try { id = parseNoteId(rawId); } catch { throw new AppError(ERROR_CODES.BAD_REQUEST, 'Invalid note id', { status: 400 }); }
      if (!await repository.remove(await getDb(env), id)) throw new AppError(ERROR_CODES.NOTES_NOT_FOUND, 'Note not found', { status: 404 });
      logger.info('note removed', { noteId: id, traceId });
      return { id };
    },
  };
}
