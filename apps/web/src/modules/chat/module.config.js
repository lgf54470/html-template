import { MODULE_IDS } from '../../../../../packages/contracts/module-ids.js';

export default {
  id: MODULE_IDS.CHAT,
  order: 30,
  icon: 'messages-square',
  label: 'Chat',
  labelKey: 'chat.menu.title',
  permissions: ['authenticated'],
  children: [{ id: 'chat-home', path: '/chat', label: 'Chat', labelKey: 'chat.menu.home', default: true }],
  load: () => import('./index.js'),
};
