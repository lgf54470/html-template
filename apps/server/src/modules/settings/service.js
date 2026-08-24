import { ERROR_CODES } from '../../../../../packages/contracts/error-codes.js';
import { AppError } from '../../core/http/errors.js';
import { TtlCache } from '../../core/cache/ttl-cache.js';

const KEY = 'settings:display';
const LOCALES = ['zh-CN', 'zh-TW', 'en'];
const THEMES = ['system', 'dark', 'light'];
const DEFAULTS = Object.freeze({ locale: 'zh-CN', theme: 'system' });

export function createSettingsService({ repository, getDb, logger, cache = new TtlCache() }) {
  return {
    async getDisplay(env, traceId) {
      const cached = cache.get(KEY);
      if (cached) return cached;
      const row = await repository.find(await getDb(env), KEY);
      const display = normalize(row ? JSON.parse(row.value) : {}, env);
      cache.set(KEY, display);
      logger.info('display settings loaded', { traceId });
      return display;
    },
    async updateDisplay(env, input, traceId) {
      const current = await this.getDisplay(env, traceId);
      const display = normalize({ ...current, ...input }, env);
      const saved = await repository.save(await getDb(env), KEY, JSON.stringify(display));
      cache.set(KEY, display);
      logger.info('display settings updated', { traceId });
      return { ...display, updatedAt: saved.updatedAt };
    },
  };
}

function normalize(input, env) {
  const locale = input.locale ?? env.DEFAULT_LOCALE ?? DEFAULTS.locale;
  const theme = input.theme ?? DEFAULTS.theme;
  if (!LOCALES.includes(locale) || !THEMES.includes(theme)) {
    throw new AppError(ERROR_CODES.SETTINGS_INVALID, 'Invalid display settings', { status: 400 });
  }
  return { locale, theme };
}
