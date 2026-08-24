import { listNotes, getNoteById, createNote, updateNote, deleteNote } from './repository.js';
import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';
import { createLogger } from '../../core/logger/index.js';

const log = createLogger({ app: 'server', module: 'notes' });

export async function getNotes(cursor, limit = 20) {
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
  const existing = await getNoteById(id);
  if (!existing) throw { code: ERROR_CODES.NOTES_NOT_FOUND, message: 'Note not found', status: 404 };
  // SEC-006: Enforce field length limits
  if (data.title && data.title.length > 500) {
    throw { code: 'VALIDATION_ERROR', message: 'Title exceeds 500 characters', status: 400 };
  }
  if (data.content && data.content.length > 100_000) {
    throw { code: 'VALIDATION_ERROR', message: 'Content exceeds 100KB', status: 400 };
  }
  await updateNote(id, data);
}

export async function removeNote(id) {
  const existing = await getNoteById(id);
  if (!existing) throw { code: ERROR_CODES.NOTES_NOT_FOUND, message: 'Note not found', status: 404 };
  await deleteNote(id);
}