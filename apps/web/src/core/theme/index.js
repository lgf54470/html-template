/**
 * core/theme —— 三态深色模式（ARCHITECTURE.md § 5.3）。
 *
 * data-theme-pref 存三态偏好（system | dark | light），落 localStorage（theme.pref）；
 * data-theme 为实际生效值，由本模块计算：system 时跟随 matchMedia。
 * index.html 内的 theme-init.js 先同步读取 localStorage 防首屏闪烁（FOUC），
 * 应用启动后再用服务端 settings:display 校准（服务端为准）。
 */

const PREF_KEY = 'theme.pref';

export function createTheme({ storage, matchMedia, eventBus, logger } = {}) {
  const store = storage ?? window.localStorage;
  const media = matchMedia ?? window.matchMedia('(prefers-color-scheme: dark)');
  const bus = eventBus ?? { emit: () => {} };

  function compute(pref) {
    if (pref === 'system') return media.matches ? 'dark' : 'light';
    return pref;
  }

  function apply(pref) {
    const theme = compute(pref);
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.themePref = pref;
    return theme;
  }

  /** 读取偏好（localStorage 或默认 system）。 */
  function getPref() {
    const cached = store.getItem(PREF_KEY);
    return cached === 'dark' || cached === 'light' ? cached : 'system';
  }

  /** 设置偏好并广播 theme:changed。 */
  function setPref(pref) {
    if (pref !== 'system' && pref !== 'dark' && pref !== 'light') return getPref();
    store.setItem(PREF_KEY, pref);
    const theme = apply(pref);
    bus.emit('theme:changed', { pref, theme });
    return theme;
  }

  /** 初始化：应用当前偏好 + 监听系统变化（system 时自动跟随）。 */
  function init() {
    const theme = apply(getPref());
    media.addEventListener?.('change', () => {
      if (getPref() === 'system') {
        const t = apply('system');
        bus.emit('theme:changed', { pref: 'system', theme: t });
      }
    });
    logger?.debug('theme initialized', { theme, pref: getPref() });
    return theme;
  }

  return { compute, apply, getPref, setPref, init, getTheme: () => compute(getPref()) };
}
