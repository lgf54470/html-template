/**
 * Settings module config — menu, routes, permissions per AGENTS.md § 4.2.
 */
export default {
  id: 'settings',
  order: 90,
  icon: 'settings',
  labelKey: 'nav.settings',
  permissions: ['authenticated'],
  children: [
    { id: 'settings-general', path: '/settings', labelKey: 'nav.settings', default: true },
  ],
  mount: () => import('./index.js'),
};