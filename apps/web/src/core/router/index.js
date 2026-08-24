/**
 * Router — History API-based routing driven by module configs (ARCHITECTURE.md § 5.5).
 */

import { createLogger } from '../logger/index.js';
import { emit } from '../event-bus/index.js';

const log = createLogger({ app: 'web', module: 'router' });

const routes = new Map(); // path -> { moduleId, moduleConfig, child }

/**
 * Register a module's routes from its module.config.js.
 * @param {object} moduleConfig
 */
export function registerModuleRoutes(moduleConfig) {
  for (const child of moduleConfig.children || []) {
    routes.set(child.path, { moduleId: moduleConfig.id, moduleConfig, child });
  }
}

/**
 * Find the matching route for a pathname.
 */
function matchRoute(pathname) {
  // Exact match first
  if (routes.has(pathname)) return routes.get(pathname);
  // Prefix match (deep links within a module)
  let best = null;
  for (const [path, route] of routes) {
    if (pathname.startsWith(path) && (!best || path.length > best[0].length)) {
      best = [path, route];
    }
  }
  return best ? best[1] : null;
}

let currentPath = window.location.pathname;
let currentModuleId = null;

/**
 * Navigate to a path.
 * @param {string} path
 */
export function navigate(path) {
  history.pushState({}, '', path);
  handleRouteChange();
}

/**
 * Handle initial load and popstate events.
 */
export function handleRouteChange() {
  const pathname = window.location.pathname;
  const route = matchRoute(pathname);
  const routePath = route?.child?.path || '/';
  emit('router:change', { path: pathname, route });
  log.debug('route changed', { path: pathname, module: route?.moduleId || 'none' });
  return route;
}

/**
 * Initialize the router with popstate listener.
 */
export function initRouter() {
  window.addEventListener('popstate', () => {
    handleRouteChange();
  });
}

/**
 * Get the current module id from the current URL.
 */
export function getCurrentModuleId() {
  return matchRoute(window.location.pathname)?.moduleId || null;
}