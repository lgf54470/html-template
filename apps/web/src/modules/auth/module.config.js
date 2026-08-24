/**
 * Auth module config — menu, routes, permissions per AGENTS.md § 4.2.
 */
export default {
  id: 'auth',
  order: 0,
  icon: 'log-in',
  labelKey: 'auth.login',
  permissions: ['public'],
  children: [
    { id: 'login', path: '/login', labelKey: 'auth.login', default: true },
  ],
  mount: () => import('./index.js'),
};