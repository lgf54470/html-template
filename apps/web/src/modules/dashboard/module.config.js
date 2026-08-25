/**
 * dashboard 模块契约（ARCHITECTURE.md § 5.2）。
 */
export default {
  id: 'dashboard',
  order: 10,
  icon: 'layout-dashboard',
  labelKey: 'dashboard.menu.title',
  permissions: ['authenticated'],
  children: [
    { id: 'dashboard-overview', path: '/dashboard', labelKey: 'dashboard.menu.overview', default: true },
  ],
  mount: () => import('./index.js'),
};
