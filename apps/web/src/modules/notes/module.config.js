/**
 * notes 模块契约（ARCHITECTURE.md § 5.2）。
 */
export default {
  id: 'notes',
  order: 20,
  icon: 'file-text',
  labelKey: 'notes.menu.title',
  permissions: ['authenticated'],
  children: [
    { id: 'notes-list', path: '/notes', labelKey: 'notes.menu.list', default: true },
    { id: 'note-editor', path: '/notes/new', labelKey: 'notes.menu.new' },
    { id: 'note-editor', path: '/notes/:id', labelKey: 'notes.menu.edit', params: ['id'] },
  ],
  mount: () => import('./index.js'),
};
