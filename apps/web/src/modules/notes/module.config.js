import { MODULE_IDS } from '../../../../../packages/contracts/module-ids.js';

export default {
  id: MODULE_IDS.NOTES,
  order: 20,
  icon: 'notebook-pen',
  label: 'Notes',
  labelKey: 'notes.menu.title',
  permissions: ['authenticated'],
  children: [{ id: 'notes-list', path: '/notes', label: 'All notes', labelKey: 'notes.menu.list', default: true }],
  load: () => import('./index.js'),
};
