import '../component/base-component.js';
import '../../shared/components/composed/segmented-control.js';
import { createLogger } from '../logger/logger.js';

const log = createLogger({ app: 'web', module: 'auth' });
const DURATIONS = ['4h', '8h', '12h', '24h', '7d', '14d', '30d', '90d'];

export function createLoginView({ context, onLoggedIn }) {
  const view = document.createElement('main');
  view.className = 'login-page';
  const title = document.createElement('h1');
  title.textContent = 'Freebuff Luna';
  const form = document.createElement('form');
  form.className = 'login-card stack';
  const heading = document.createElement('h2');
  heading.textContent = context.i18n.t('common.login');
  const password = document.createElement('input');
  password.type = 'password';
  password.autocomplete = 'current-password';
  password.placeholder = context.i18n.t('common.password');
  password.required = true;
  const duration = document.createElement('segmented-control');
  duration.setAttribute('aria-label', context.i18n.t('common.sessionDuration'));
  duration.setAttribute('value', '8h');
  duration.setAttribute('options', JSON.stringify(DURATIONS.map((value) => ({ value, label: value }))));
  const keep = document.createElement('button');
  keep.type = 'button';
  keep.className = 'button button--secondary login__keep';
  keep.textContent = context.i18n.t('common.keepUntilClose');
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'button button--primary';
  submit.textContent = context.i18n.t('common.login');
  const error = document.createElement('p');
  error.className = 'login__error';
  error.setAttribute('role', 'alert');
  form.append(heading, password, duration, keep, submit, error);
  view.append(title, form);

  async function login(selectedDuration) {
    submit.disabled = true;
    keep.disabled = true;
    error.textContent = '';
    try {
      await context.api.login(password.value, selectedDuration);
      context.eventBus.emit('auth:logged-in');
      onLoggedIn();
    } catch (loginError) {
      error.textContent = loginError.message || context.i18n.t('common.loginFailed');
      log.warn('login form rejected', { code: loginError.code });
    } finally {
      submit.disabled = false;
      keep.disabled = false;
    }
  }

  form.addEventListener('submit', (event) => { event.preventDefault(); login(duration.getAttribute('value') || '8h'); });
  keep.addEventListener('click', () => login('until-browser-close'));
  return { element: view, destroy: () => view.remove() };
}
