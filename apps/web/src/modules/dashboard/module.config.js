import { MODULE_IDS } from '../../../../../packages/contracts/module-ids.js';

export default {
  id: MODULE_IDS.DASHBOARD,
  order: 10,
  icon: 'layout-dashboard',
  label: 'Dashboard',
  labelKey: 'dashboard.menu.title',
  permissions: ['authenticated'],
  children: [{ id: 'dashboard-home', path: '/', label: 'Overview', labelKey: 'dashboard.menu.overview', default: true }],
  load: () => import('./index.js'),
};
