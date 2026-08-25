/**
 * layout/login-view —— 登录页（ARCHITECTURE.md § 6.4 UI 规范）。
 *
 * - 2×4 会话时长网格（复用 SegmentedControl/Button 语义，数据源为 AUTH_DURATIONS）；
 * - 底部“直到下次浏览器打开前保持登录”独立大按钮，等同一次直接提交；
 * - 网格选中后“登录”按钮即“以该时长登录”。
 */

import { h } from '../shared/utils/dom.js';
import { icon } from '../shared/icons/index.js';
import { AUTH_DURATIONS, UNTIL_BROWSER_CLOSE } from '../../../../packages/contracts/error-codes.js';

export function renderLoginView({ ctx }) {
  const t = ctx.i18n.t.bind(ctx.i18n);
  const { apiClient, logger } = ctx;
  let selectedDuration = AUTH_DURATIONS[0].id;
  let busy = false;

  const passwordInput = h('input', {
    class: 'fb-input__control login__password',
    type: 'password',
    placeholder: t('auth.passwordPlaceholder'),
    'aria-label': t('auth.password'),
  });

  const errorBox = h('p', { class: 'login__error', hidden: true });

  function setError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }

  async function submit(duration) {
    if (busy) return;
    const password = passwordInput.value;
    if (!password) {
      setError(t('auth.passwordRequired'));
      return;
    }
    busy = true;
    loginBtn.disabled = true;
    try {
      await apiClient.login(password, duration);
      // 登录成功后由 auth:logged-in 事件驱动壳层切换，无需手动导航
    } catch (err) {
      busy = false;
      loginBtn.disabled = false;
      setError(err.code === 'AUTH_RATE_LIMITED' || err.code === 'AUTH_INVALID_PASSWORD' ? t('auth.loginFailed') : err.message);
      logger.warn('login failed', { code: err.code });
    }
  }

  const durationItems = AUTH_DURATIONS.map((d) =>
    h('button', {
      class: ['login__duration', d.id === selectedDuration ? 'login__duration--active' : ''].join(' '),
      type: 'button',
      dataset: { duration: d.id },
      onClick: () => {
        selectedDuration = d.id;
        durationItems.forEach((el) => el.classList.toggle('login__duration--active', el.dataset.duration === d.id));
        setError('');
      },
    }, t(d.labelKey)),
  );

  const loginBtn = h('button', {
    class: 'fb-btn fb-btn--primary fb-btn--lg login__submit',
    type: 'button',
    onClick: () => submit(selectedDuration),
  }, t('auth.login'));

  const untilCloseBtn = h('button', {
    class: 'fb-btn fb-btn--outline fb-btn--lg login__until-close',
    type: 'button',
    onClick: () => submit(UNTIL_BROWSER_CLOSE),
  }, t('auth.untilBrowserClose'));

  passwordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submit(selectedDuration);
  });

  return h('div', { class: 'login-page' }, [
    h('div', { class: 'login-page__card' }, [
      h('div', { class: 'login-page__brand' }, [icon('shield-check'), h('h1', {}, t('common.appName'))]),
      h('p', { class: 'login-page__hint' }, t('auth.title')),
      passwordInput,
      h('div', { class: 'login-page__durations' }, [
        h('p', { class: 'login-page__section-label' }, t('auth.durationLabel')),
        h('div', { class: 'login-page__grid' }, durationItems),
      ]),
      errorBox,
      loginBtn,
      h('div', { class: 'login-page__divider' }),
      untilCloseBtn,
    ]),
  ]);
}
