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

test('note CRUD lifecycle', async () => {
  // 创建
  const created = await authed(app, '/api/notes', { token, method: 'POST', body: { title: 'hello', content: 'world' } });
  assert.equal(created.status, 201);
  const note = created.json.data;
  assert.ok(note.id);
  assert.deepEqual(note.tags, []);
  // 读取
  const fetched = await authed(app, `/api/notes/${note.id}`, { token });
  assert.equal(fetched.json.data.title, 'hello');
  // 更新
  const updated = await authed(app, `/api/notes/${note.id}`, { token, method: 'PUT', body: { title: 'hello2', content: 'w2' } });
  assert.equal(updated.json.data.title, 'hello2');
  // 删除
  const deleted = await authed(app, `/api/notes/${note.id}`, { token, method: 'DELETE' });
  assert.equal(deleted.status, 200);
  const gone = await authed(app, `/api/notes/${note.id}`, { token });
  assert.equal(gone.status, 404);
  assert.equal(gone.json.error.code, 'NOTES_NOT_FOUND');
});

test('validation errors return 400', async () => {
  const res = await authed(app, '/api/notes', { token, method: 'POST', body: { content: 'no title' } });
  assert.equal(res.status, 400);
  assert.equal(res.json.error.code, 'VALIDATION_ERROR');
});

test('tags lifecycle and note-tag linking', async () => {
  const tag = await authed(app, '/api/notes/tags', { token, method: 'POST', body: { name: '重要' } });
  assert.equal(tag.status, 201);

  const dup = await authed(app, '/api/notes/tags', { token, method: 'POST', body: { name: '重要' } });
  assert.equal(dup.status, 409);
  assert.equal(dup.json.error.code, 'NOTES_TAG_DUPLICATE');

  const note = await authed(app, '/api/notes', {
    token,
    method: 'POST',
    body: { title: 't', content: 'c', tagIds: [tag.json.data.id] },
  });
  assert.equal(note.json.data.tags[0].name, '重要');

  // 按标签筛选
  const filtered = await authed(app, `/api/notes?tag_id=${tag.json.data.id}`, { token });
  assert.equal(filtered.json.data.items.length, 1);

  // 重命名标签
  const renamed = await authed(app, `/api/notes/tags/${tag.json.data.id}`, { token, method: 'PUT', body: { name: '高优' } });
  assert.equal(renamed.json.data.name, '高优');
});

test('cursor pagination via API', async () => {
  for (let i = 1; i <= 5; i += 1) {
    await authed(app, '/api/notes', { token, method: 'POST', body: { title: `n${i}` } });
  }
  const page1 = await authed(app, '/api/notes?limit=2', { token });
  assert.equal(page1.json.data.items.length, 2);
  assert.ok(page1.json.data.nextCursor);
  const page2 = await authed(app, `/api/notes?limit=2&cursor=${page1.json.data.nextCursor}`, { token });
  assert.equal(page2.json.data.items.length, 2);
  const page3 = await authed(app, `/api/notes?limit=2&cursor=${page2.json.data.nextCursor}`, { token });
  assert.equal(page3.json.data.items.length, 1);
  assert.equal(page3.json.data.nextCursor, null);
});

test('invalid cursor is ignored', async () => {
  const res = await authed(app, '/api/notes?cursor=!!!not-base64!!!', { token });
  assert.equal(res.status, 200);
});
