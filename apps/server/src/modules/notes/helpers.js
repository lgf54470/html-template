const MAX_TITLE_LENGTH = 200;
const MAX_CONTENT_LENGTH = 100_000;

export function parseNoteId(value) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error('Invalid note id');
  return id;
}

export function validateNoteInput(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Note must be an object');
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const content = typeof input.content === 'string' ? input.content : '';
  if (!title || title.length > MAX_TITLE_LENGTH || content.length > MAX_CONTENT_LENGTH) throw new Error('Invalid note input');
  return { title, content };
}

export function decodeCursor(cursor) {
  if (!cursor) return null;
  try {
    const decoded = JSON.parse(new TextDecoder().decode(base64Decode(cursor)));
    if (!Number.isSafeInteger(decoded.createdAt) || !Number.isSafeInteger(decoded.id)) throw new Error('Invalid cursor');
    return decoded;
  } catch {
    throw new Error('Invalid cursor');
  }
}

export function encodeCursor(value) {
  return base64Encode(new TextEncoder().encode(JSON.stringify(value)));
}

function base64Encode(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64Decode(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(value.length / 4) * 4, '=');
  const binary = atob(normalized);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}
