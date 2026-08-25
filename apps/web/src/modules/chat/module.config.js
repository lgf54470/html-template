/**
 * chat 模块契约（ARCHITECTURE.md § 5.2）。
 */
export default {
  id: 'chat',
  order: 30,
  icon: 'message-square',
  labelKey: 'chat.menu.title',
  permissions: ['authenticated'],
  children: [
    { id: 'chat-conversation', path: '/chat', labelKey: 'chat.menu.conversation', default: true },
  ],
  mount: () => import('./index.js'),
};
