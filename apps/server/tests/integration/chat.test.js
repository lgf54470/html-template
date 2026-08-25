import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createTestApp, login, authed } from './helpers.js';

let app;
let close;
let token;

beforeEach(async () => {
  ({ app, close } = await createTestApp());
  token = (await login(app)).token;
});

afterEach(() => close());

test('conversation lifecycle', async () => {
  const created = await authed(app, '/api/chat/conversations', { token, method: 'POST', body: { title: '讨论' } });
  assert.equal(created.status, 201);
  const id = created.json.data.id;

  const list = await authed(app, '/api/chat/conversations', { token });
  assert.equal(list.json.data.length, 1);
  assert.equal(list.json.data[0].message_count, 0);

  const detail = await authed(app, `/api/chat/conversations/${id}`, { token });
  assert.equal(detail.json.data.title, '讨论');
  assert.deepEqual(detail.json.data.messages, []);

  const deleted = await authed(app, `/api/chat/conversations/${id}`, { token, method: 'DELETE' });
  assert.equal(deleted.status, 200);
  const gone = await authed(app, `/api/chat/conversations/${id}`, { token });
  assert.equal(gone.status, 404);
});

test('sendMessage returns user + assistant messages', async () => {
  const conv = await authed(app, '/api/chat/conversations', { token, method: 'POST', body: { title: 'c' } });
  const id = conv.json.data.id;
  const sent = await authed(app, `/api/chat/conversations/${id}/messages`, { token, method: 'POST', body: { content: '在吗' } });
  assert.equal(sent.status, 201);
  assert.equal(sent.json.data.userMessage.role, 'user');
  assert.equal(sent.json.data.assistantMessage.role, 'assistant');
  assert.ok(sent.json.data.assistantMessage.content.includes('在吗'));

  const list = await authed(app, '/api/chat/conversations', { token });
  assert.equal(list.json.data[0].message_count, 2);
});

test('message to missing conversation returns 404', async () => {
  const res = await authed(app, '/api/chat/conversations/nope/messages', { token, method: 'POST', body: { content: 'x' } });
  assert.equal(res.status, 404);
  assert.equal(res.json.error.code, 'CHAT_CONVERSATION_NOT_FOUND');
});

test('empty message rejected with 400', async () => {
  const conv = await authed(app, '/api/chat/conversations', { token, method: 'POST', body: { title: 'c' } });
  const id = conv.json.data.id;
  const res = await authed(app, `/api/chat/conversations/${id}/messages`, { token, method: 'POST', body: { content: '  ' } });
  assert.equal(res.status, 400);
});
