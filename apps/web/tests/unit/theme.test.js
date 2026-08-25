/**
 * core/theme 单元测试（注入 storage/matchMedia，DOM 仅用最小桩）。
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTheme } from '../../src/core/theme/index.js';

function makeTheme({ pref = 'system', systemDark = false, events = [] } = {}) {
  const store = new Map();
  if (pref !== 'system') store.set('theme.pref', pref);
  globalThis.document = { documentElement: { dataset: {}, lang: 'zh-CN' } };
  const matchMedia = { matches: systemDark, addEventListener: () => {} };
  const theme = createTheme({
    storage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
    matchMedia,
    eventBus: { emit: (name, payload) => events.push({ name, payload }) },
    logger: { debug: () => {} },
  });
  return { theme, store, events };
}

test('默认偏好为 system', () => {
  const { theme } = makeTheme();
  assert.equal(theme.getPref(), 'system');
});

test('localStorage 中存了偏好则读回', () => {
  const { theme } = makeTheme({ pref: 'dark' });
  assert.equal(theme.getPref(), 'dark');
});

test('setPref 落 localStorage 并广播 theme:changed', () => {
  const { theme, store, events } = makeTheme();
  theme.setPref('light');
  assert.equal(store.get('theme.pref'), 'light');
  assert.equal(theme.getPref(), 'light');
  assert.ok(events.some((e) => e.name === 'theme:changed' && e.payload.pref === 'light'));
});

test('非法偏好被忽略并返回当前偏好', () => {
  const { theme } = makeTheme();
  assert.equal(theme.setPref('neon'), 'system');
  assert.equal(theme.getPref(), 'system');
});

test('compute: system 跟随 matchMedia', () => {
  const { theme } = makeTheme({ systemDark: true });
  assert.equal(theme.compute('system'), 'dark');
  assert.equal(theme.compute('light'), 'light');
});

test('apply 写 data-theme / data-theme-pref', () => {
  const { theme } = makeTheme();
  theme.apply('dark');
  assert.equal(document.documentElement.dataset.theme, 'dark');
  assert.equal(document.documentElement.dataset.themePref, 'dark');
});

test('init 应用当前偏好（默认 light）', () => {
  const { theme } = makeTheme();
  assert.equal(theme.init(), 'light');
  assert.equal(document.documentElement.dataset.theme, 'light');
});
