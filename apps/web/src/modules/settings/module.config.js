import { MODULE_IDS } from '../../../../../packages/contracts/module-ids.js';

export default {
  id: MODULE_IDS.SETTINGS,
  order: 40,
  icon: 'settings',
  label: 'Settings',
  labelKey: 'settings.menu.title',
  permissions: ['authenticated'],
  children: [{ id: 'settings-display', path: '/settings', label: 'Display', labelKey: 'settings.menu.display', default: true }],
  load: () => import('./index.js'),
};
