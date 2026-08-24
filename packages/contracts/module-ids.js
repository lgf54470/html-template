/**
 * The only source of truth for module identifiers shared by browser and server.
 */
export const MODULE_IDS = Object.freeze({
  DASHBOARD: 'dashboard',
  NOTES: 'notes',
  CHAT: 'chat',
  SETTINGS: 'settings',
});

export const MODULE_ID_LIST = Object.freeze(Object.values(MODULE_IDS));

export function isModuleId(value) {
  return MODULE_ID_LIST.includes(value);
}
