import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme } from '../../src/core/theme/theme.js';

test('explicit theme preferences resolve directly', () => {
  assert.equal(resolveTheme('dark'), 'dark');
  assert.equal(resolveTheme('light'), 'light');
});
