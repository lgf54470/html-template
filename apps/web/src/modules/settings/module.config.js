/**
 * settings 模块契约（ARCHITECTURE.md § 5.2）。
 */
export default {
  id: 'settings',
  order: 40,
  icon: 'settings',
  labelKey: 'settings.menu.title',
  permissions: ['authenticated'],
  children: [
    { id: 'settings-view', path: '/settings', labelKey: 'settings.menu.general', default: true },
  ],
  mount: () => import('./index.js'),
};
