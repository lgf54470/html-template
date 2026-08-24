/**
 * Auth — login page. Plain HTML elements, direct event handlers, zero Web Components.
 * SEC-017: Translation strings escaped before innerHTML interpolation.
 */

import { BaseComponent } from '../../../../core/component/index.js';
import { loginApi } from '../../api.js';
import { toast } from '../../../../shared/components/composed/toast.js';
import { escapeHtml } from '../../../../shared/utils/index.js';
import { createLogger } from '../../../../core/logger/index.js';

const log = createLogger({ app: 'web', module: 'auth' });

const DURATIONS = [
  { v: '4h',  k: 'auth.duration.4h' },
  { v: '8h',  k: 'auth.duration.8h' },
  { v: '12h', k: 'auth.duration.12h' },
  { v: '24h', k: 'auth.duration.24h' },
  { v: '7d',  k: 'auth.duration.7d' },
  { v: '14d', k: 'auth.duration.14d' },
  { v: '30d', k: 'auth.duration.30d' },
  { v: '90d', k: 'auth.duration.90d' },
];

export class LoginView extends BaseComponent {
  static componentName = 'login-view';

  #dur = '24h';

  render() {
    const t = this.ctx?.t || ((k) => k);
    // SEC-017: escape all translated strings before injecting into innerHTML
    const h = (k, fallback) => escapeHtml(t(k) || fallback || k);
    let pwdInput;

    this.innerHTML = `
      <style>
        .lv-wrap { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:100vh; padding:var(--space-4); background:hsl(var(--color-background)); }
        .lv-card { width:100%; max-width:27rem; padding:var(--space-8); background:hsl(var(--color-card)); border:1px solid hsl(var(--color-border)); border-radius:var(--radius-lg); box-shadow:var(--shadow-lg); }
        .lv-title { text-align:center; font-size:var(--font-size-2xl); font-weight:var(--font-weight-bold); margin-bottom:var(--space-6); }
        .lv-inp { display:block; width:100%; height:2.5rem; padding:0 var(--space-3); font-size:var(--font-size-sm); background:hsl(var(--color-background)); color:hsl(var(--color-foreground)); border:1px solid hsl(var(--color-input)); border-radius:var(--radius); outline:none; margin-bottom:var(--space-6); }
        .lv-inp:focus { border-color:hsl(var(--color-ring)); }
        .lv-durlbl { font-size:var(--font-size-sm); font-weight:var(--font-weight-medium); color:hsl(var(--color-muted-foreground)); margin-bottom:var(--space-2); }
        .lv-durgrid { display:grid; grid-template-columns:repeat(4,1fr); gap:var(--space-2); margin-bottom:var(--space-4); }
        .lv-durbtn { padding:var(--space-2) var(--space-3); font-size:var(--font-size-sm); background:hsl(var(--color-muted)); color:hsl(var(--color-foreground)); border:1px solid hsl(var(--color-border)); border-radius:var(--radius); cursor:pointer; font-weight:var(--font-weight-normal); }
        .lv-durbtn.sel { background:hsl(var(--color-primary)); color:hsl(var(--color-primary-foreground)); font-weight:var(--font-weight-semibold); }
        .lv-submit { display:flex; align-items:center; justify-content:center; width:100%; padding:var(--space-3) var(--space-4); font-size:var(--font-size-sm); font-weight:var(--font-weight-medium); background:hsl(var(--color-primary)); color:hsl(var(--color-primary-foreground)); border:none; border-radius:var(--radius); cursor:pointer; margin-bottom:var(--space-4); }
        .lv-submit:hover { opacity:0.9; }
        .lv-keep { width:100%; padding:var(--space-4); font-size:var(--font-size-base); font-weight:var(--font-weight-semibold); background:hsl(var(--color-muted)); color:hsl(var(--color-primary)); border:1px solid hsl(var(--color-border)); border-radius:var(--radius); cursor:pointer; }
      </style>
      <div class="lv-wrap">
        <div class="lv-card">
          <h1 class="lv-title">${h('auth.login')}</h1>
          <input id="lv-password" class="lv-inp" type="password" placeholder="${h('auth.password')}" autocomplete="current-password">
          <div class="lv-durlbl">Session duration</div>
          <div class="lv-durgrid" id="lv-grid"></div>
          <button id="lv-login-btn" class="lv-submit" type="button">${h('auth.loginBtn')}</button>
          <button id="lv-keep-btn" class="lv-keep" type="button">${h('auth.keepUntilClose')}</button>
        </div>
      </div>
    `;

    // Wire up elements after innerHTML settles
    pwdInput = this.querySelector('#lv-password');
    const grid = this.querySelector('#lv-grid');
    const loginBtn = this.querySelector('#lv-login-btn');
    const keepBtn = this.querySelector('#lv-keep-btn');

    // Duration grid — uses DOM textContent (no XSS risk)
    for (const d of DURATIONS) {
      const b = document.createElement('button');
      b.textContent = t(d.k);
      b.className = 'lv-durbtn' + (d.v === '24h' ? ' sel' : '');
      b.type = 'button';
      b.onclick = () => {
        grid.querySelectorAll('.lv-durbtn').forEach(el => el.classList.remove('sel'));
        b.classList.add('sel');
        this.#dur = d.v;
      };
      grid.appendChild(b);
    }

    // Submit handler
    const doLogin = (dur) => {
      const pw = pwdInput.value;
      log.info('login attempt', { hasPassword: !!pw, duration: dur || this.#dur });
      if (!pw) { toast.warn('Please enter password'); return; }
      loginApi(pw, dur || this.#dur).then(result => {
        log.info('login success');
        const s = (dur || this.#dur) === 'until-browser-close' ? sessionStorage : localStorage;
        s.setItem('session:token', result.token);
        window.location.href = '/dashboard';
      }).catch(err => {
        log.error('login failed', err);
        toast.error(err.message || 'Login failed');
      });
    };

    loginBtn.onclick = () => doLogin();
    keepBtn.onclick = () => doLogin('until-browser-close');
    pwdInput.onkeydown = (e) => { if (e.key === 'Enter') doLogin(); };
  }
}

if (!customElements.get('login-view')) {
  customElements.define('login-view', LoginView);
}