/**
 * Chat module config — menu, routes, permissions per AGENTS.md § 4.2.
 */
export default {
  id: 'chat',
  order: 30,
  icon: 'message-circle',
  labelKey: 'nav.chat',
  permissions: ['authenticated'],
  children: [
    { id: 'chat-list', path: '/chat', labelKey: 'nav.chat', default: true },
  ],
  mount: () => import('./index.js'),
};