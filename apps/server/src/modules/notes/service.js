import { listNotes, getNoteById, createNote, updateNote, deleteNote } from './repository.js';
import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'notes' });

export async function getNotes(cursor, limit = 20) {
  // PERF-008: repository fetches limit+1 for hasMore detection.
  // Only decrypt and return the first 'limit' rows; drop the probe row.
  const rows = await listNotes(cursor, limit);
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? items[items.length - 1]?.created_at : null;
  return { items, nextCursor };
}

export async function getNote(id) {
  const note = await getNoteById(id);
  if (!note) throw { code: ERROR_CODES.NOTES_NOT_FOUND, message: 'Note not found', status: 404 };
  return note;
}

export async function addNote(data) {
  // SEC-006: Enforce field length limits to prevent storage DoS
  if (data.title && data.title.length > 500) {
    throw { code: 'VALIDATION_ERROR', message: 'Title exceeds 500 characters', status: 400 };
  }
  if (data.content && data.content.length > 100_000) {
    throw { code: 'VALIDATION_ERROR', message: 'Content exceeds 100KB', status: 400 };
  }
  return createNote(data);
}

export async function editNote(id, data) {
  // SEC-006: Enforce field length limits
  if (data.title && data.title.length > 500) {
    throw { code: 'VALIDATION_ERROR', message: 'Title exceeds 500 characters', status: 400 };
  }
  if (data.content && data.content.length > 100_000) {
    throw { code: 'VALIDATION_ERROR', message: 'Content exceeds 100KB', status: 400 };
  }
  // PERF-010: Single UPDATE; check affected rows instead of SELECT+UPDATE
  const result = await updateNote(id, data);
  if (result?.changes === 0) {
    throw { code: ERROR_CODES.NOTES_NOT_FOUND, message: 'Note not found', status: 404 };
  }
}

export async function removeNote(id) {
  // PERF-010: Single DELETE; check affected rows instead of SELECT+DELETE
  const result = await deleteNote(id);
  if (result?.changes === 0) {
    throw { code: ERROR_CODES.NOTES_NOT_FOUND, message: 'Note not found', status: 404 };
  }
}