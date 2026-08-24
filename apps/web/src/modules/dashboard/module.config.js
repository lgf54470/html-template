export default {
  id: 'dashboard',
  order: 10,
  icon: 'layout-dashboard',
  labelKey: 'nav.dashboard',
  permissions: ['authenticated'],
  children: [
    { id: 'dashboard-home', path: '/dashboard', labelKey: 'nav.dashboard', default: true },
  ],
  mount: () => import('./index.js'),
};