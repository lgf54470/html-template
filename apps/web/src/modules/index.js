import dashboard from './dashboard/module.config.js';
import notes from './notes/module.config.js';
import chat from './chat/module.config.js';
import settings from './settings/module.config.js';

export const modules = Object.freeze([dashboard, notes, chat, settings].sort((a, b) => a.order - b.order));
export const routes = modules.flatMap((module) => module.children.map((child) => ({ ...child, load: module.load })));
