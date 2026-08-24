/**
 * Notes module config — menu, routes, permissions per AGENTS.md § 4.2.
 */
export default {
  id: 'notes',
  order: 20,
  icon: 'notebook-pen',
  labelKey: 'nav.notes',
  permissions: ['authenticated'],
  children: [
    { id: 'notes-list', path: '/notes', labelKey: 'nav.notes', default: true },
  ],
  mount: () => import('./index.js'),
};