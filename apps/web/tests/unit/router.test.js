/**
 * Router unit tests — route registration and matching.
 */

import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

beforeEach(() => {
  globalThis.localStorage = { getItem: () => null, setItem: () => {} };
  globalThis.window = {
    location: { pathname: '/' },
    matchMedia: () => ({ matches: false, addEventListener: () => {} }),
    addEventListener: () => {},
    dispatchEvent: () => {},
    __appCtx: {},
  };
  globalThis.history = { pushState: () => {}, replaceState: () => {} };
  globalThis.console = { log: () => {}, warn: () => {}, error: () => {} };
});

describe('Router — registerModuleRoutes', () => {
  it('registers routes from module config', async () => {
    const { registerModuleRoutes, handleRouteChange } = await import('../../src/core/router/index.js');

    const moduleConfig = {
      id: 'test',
      children: [
        { id: 'home', path: '/test', labelKey: 'test.home', default: true },
      ],
      mount: async () => ({ mount: () => {}, unmount: () => {} }),
    };
    registerModuleRoutes(moduleConfig);

    // Set pathname and route
    window.location.pathname = '/test';
    const route = handleRouteChange();
    assert.ok(route !== null);
    assert.equal(route.moduleId, 'test');
  });

  it('returns null for unmatched paths', async () => {
    const { handleRouteChange } = await import('../../src/core/router/index.js');

    window.location.pathname = '/nonexistent-page';
    const route = handleRouteChange();
    assert.equal(route, null);
  });

  it('prefix match for sub-routes', async () => {
    const { registerModuleRoutes, handleRouteChange } = await import('../../src/core/router/index.js');

    const moduleConfig = {
      id: 'notes',
      children: [
        { id: 'notes-list', path: '/notes', labelKey: 'notes.list', default: true },
      ],
      mount: async () => ({ mount: () => {}, unmount: () => {} }),
    };
    registerModuleRoutes(moduleConfig);

    // Sub-route should match the parent module
    window.location.pathname = '/notes';
    const route = handleRouteChange();
    assert.ok(route !== null);
    assert.equal(route.moduleId, 'notes');
  });
});