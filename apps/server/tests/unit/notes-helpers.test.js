import test from 'node:test';
import assert from 'node:assert/strict';
import { decodeCursor, encodeCursor, validateNoteInput } from '../../src/modules/notes/helpers.js';

test('note input trims title and preserves content', () => {
  assert.deepEqual(validateNoteInput({ title: '  Hello ', content: 'Body' }), { title: 'Hello', content: 'Body' });
  assert.throws(() => validateNoteInput({ title: '', content: '' }));
});

test('cursor round trips', () => {
  const cursor = encodeCursor({ createdAt: 10, id: 2 });
  assert.deepEqual(decodeCursor(cursor), { createdAt: 10, id: 2 });
});
