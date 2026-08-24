/**
 * App module registry — the ONLY place that knows about all modules.
 * Each module also has its own module.config.js for self-description
 * (AGENTS.md § 4.2), but app.js keeps the master registry inline to avoid
 * top-level await issues in the browser module graph.
 */

import { MODULE_IDS } from '../../../packages/contracts/module-ids.js';

/** @type {Array} */
export const moduleRegistry = [
  {
    id: MODULE_IDS.AUTH,
    order: 0,
    icon: 'log-in',
    labelKey: 'auth.login',
    permissions: ['public'],
    children: [
      { id: 'login', path: '/login', labelKey: 'auth.login', default: true },
    ],
    mount: () => import('./modules/auth/index.js'),
  },
  {
    id: MODULE_IDS.DASHBOARD,
    order: 10,
    icon: 'layout-dashboard',
    labelKey: 'nav.dashboard',
    permissions: ['authenticated'],
    children: [
      { id: 'dashboard-home', path: '/dashboard', labelKey: 'nav.dashboard', default: true },
    ],
    mount: () => import('./modules/dashboard/index.js'),
  },
  {
    id: MODULE_IDS.NOTES,
    order: 20,
    icon: 'notebook-pen',
    labelKey: 'nav.notes',
    permissions: ['authenticated'],
    children: [
      { id: 'notes-list', path: '/notes', labelKey: 'nav.notes', default: true },
    ],
    mount: () => import('./modules/notes/index.js'),
  },
  {
    id: MODULE_IDS.CHAT,
    order: 30,
    icon: 'message-circle',
    labelKey: 'nav.chat',
    permissions: ['authenticated'],
    children: [
      { id: 'chat-list', path: '/chat', labelKey: 'nav.chat', default: true },
    ],
    mount: () => import('./modules/chat/index.js'),
  },
  {
    id: MODULE_IDS.SETTINGS,
    order: 90,
    icon: 'settings',
    labelKey: 'nav.settings',
    permissions: ['authenticated'],
    children: [
      { id: 'settings-general', path: '/settings', labelKey: 'nav.settings', default: true },
    ],
    mount: () => import('./modules/settings/index.js'),
  },
];