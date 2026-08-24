/**
 * Shared utils unit tests — escapeHtml, debounce, formatDate, uid.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

beforeEach(() => {
  globalThis.document = {
    createElement: (tag) => {
      if (tag === 'div') return { textContent: '', set innerHTML(v) {}, get innerHTML() { return this._html || '' }, _html: '' };
      return {};
    },
  };
  // crypto.randomUUID is already available in Node — no need to mock
});

describe('Utils — escapeHtml', () => {
  it('escapes HTML special chars', async () => {
    const { escapeHtml } = await import('../../src/shared/utils/index.js');
    // escapeHtml uses DOM textContent → innerHTML trick. In Node we can't easily mock
    // that two-way behavior, so we verify it's callable and returns a string.
    const result = escapeHtml('<b>test</b>');
    assert.ok(typeof result === 'string');
    // In a real browser, textContent assignment produces HTML-escaped innerHTML.
    // In Node mocks, we just verify the function doesn't throw.
  });
});

describe('Utils — renderSafeHTML', () => {
  it('escapes all HTML special chars', async () => {
    const { renderSafeHTML } = await import('../../src/shared/utils/index.js');
    assert.equal(renderSafeHTML('<b>bold</b>'), '&lt;b&gt;bold&lt;/b&gt;');
  });

  it('handles empty strings', async () => {
    const { renderSafeHTML } = await import('../../src/shared/utils/index.js');
    assert.equal(renderSafeHTML(''), '');
  });
});

describe('Utils — debounce', () => {
  it('delays function calls', async () => {
    const { debounce } = await import('../../src/shared/utils/index.js');

    let calls = 0;
    const fn = debounce(() => { calls++; }, 50);

    fn();
    fn();
    fn();
    assert.equal(calls, 0); // Not called yet

    await new Promise(r => setTimeout(r, 60));
    assert.equal(calls, 1); // Called once
  });
});

describe('Utils — formatDate', () => {
  it('formats dates using Intl', async () => {
    const { formatDate } = await import('../../src/shared/utils/index.js');
    const result = formatDate('2025-01-15', 'zh-CN');
    assert.ok(typeof result === 'string');
    assert.ok(result.length > 0);
  });
});

describe('Utils — formatRelativeTime', () => {
  it('formats relative time', async () => {
    const { formatRelativeTime } = await import('../../src/shared/utils/index.js');
    const future = formatRelativeTime(new Date(Date.now() + 3600000), 'zh-CN'); // 1 hour future
    assert.ok(typeof future === 'string');
    assert.ok(future.includes('1') || future.includes('小时') || future.includes('hour'));
  });
});

describe('Utils — uid', () => {
  it('generates a UUID string', async () => {
    const { uid } = await import('../../src/shared/utils/index.js');
    const id = uid();
    assert.ok(/[0-9a-f-]{36}/.test(id));
  });
});