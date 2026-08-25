/**
 * layout/header —— 顶栏。
 * 包含：移动端汉堡按钮、当前页标题、三态主题开关、用户头像、退出登录。
 */

import { h } from '../shared/utils/dom.js';
import { icon } from '../shared/icons/index.js';

export function renderHeader({ ctx, onMenu, titleEl }) {
  const t = ctx.i18n.t.bind(ctx.i18n);
  const { theme, apiClient } = ctx;

  const menuBtn = h('button', {
    class: 'header__menu-btn',
    type: 'button',
    'aria-label': t('layout.menu'),
    onClick: () => onMenu(),
  }, icon('menu'));

  const themeSwitch = document.createElement('fb-theme-switch');
  themeSwitch.labels = { system: t('theme.system'), light: t('theme.light'), dark: t('theme.dark') };
  themeSwitch.setAttribute('value', theme.getPref());
  themeSwitch.addEventListener('change', (e) => {
    theme.setPref(e.detail.value);
  });

  const avatar = document.createElement('fb-avatar');
  avatar.setAttribute('name', ctx.profileName?.() ?? '');
  avatar.setAttribute('size', 'sm');

  const logoutBtn = h('button', {
    class: 'header__icon-btn',
    type: 'button',
    title: t('common.logout'),
    'aria-label': t('common.logout'),
    onClick: () => apiClient.logout(),
  }, icon('log-out'));

  const actions = h('div', { class: 'header__actions' }, [themeSwitch, avatar, logoutBtn]);

  const header = h('header', { class: 'app-shell__header' }, [menuBtn, h('h1', { class: 'header__title' }, titleEl), actions]);
  return header;
}
