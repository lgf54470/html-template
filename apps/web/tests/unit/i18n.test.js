import test from 'node:test';
import assert from 'node:assert/strict';
import { createI18n } from '../../src/core/i18n/i18n.js';

test('i18n returns keys when a bundle is unavailable', () => {
  const i18n = createI18n({ defaultLocale: 'en' });
  assert.equal(i18n.t('missing.key'), 'missing.key');
});
