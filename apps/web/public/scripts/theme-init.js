/**
 * theme-init.js —— 首屏主题防闪烁（FOUC）守护脚本（ARCHITECTURE.md § 5.3）。
 *
 * 渲染阻塞：同步读取 localStorage 缓存的偏好，立即设置 <html data-theme>。
 * 偏好源：core/theme 写入的 'theme.pref'（system | dark | light）；
 * 服务端 settings:display 的校准在应用启动后执行（服务端为准，本地仅乐观展示）。
 */
(function () {
  try {
    var pref = window.localStorage.getItem('theme.pref');
    if (pref !== 'dark' && pref !== 'light') pref = 'system';
    var dark = pref === 'dark' ||
      (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.themePref = pref;
  } catch (e) {
    /* 隐私模式等场景下 localStorage 不可用，静默使用默认浅色 */
    document.documentElement.dataset.theme = 'light';
  }
})();
