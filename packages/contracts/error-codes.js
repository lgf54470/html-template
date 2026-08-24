/** Standardized error codes — single source of truth for frontend and backend. */

export const ERROR_CODES = {
  // Auth
  AUTH_INVALID_PASSWORD: 'AUTH_INVALID_PASSWORD',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_RATE_LIMITED: 'AUTH_RATE_LIMITED',
  AUTH_REQUIRED: 'AUTH_REQUIRED',

  // Generic
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  METHOD_NOT_ALLOWED: 'METHOD_NOT_ALLOWED',

  // Notes
  NOTES_NOT_FOUND: 'NOTES_NOT_FOUND',
  NOTES_TAG_NOT_FOUND: 'NOTES_TAG_NOT_FOUND',

  // Settings
  SETTINGS_KEY_NOT_FOUND: 'SETTINGS_KEY_NOT_FOUND',
  SETTINGS_INVALID_VALUE: 'SETTINGS_INVALID_VALUE',

  // Chat
  CHAT_CONVERSATION_NOT_FOUND: 'CHAT_CONVERSATION_NOT_FOUND',
};

/** Fields that must be encrypted before storage (per-table mapping). */
export const ENCRYPTED_FIELDS = {
  app_settings: ['value'], // when is_encrypted=1
  notes_data: ['title', 'content'],
  chat_messages: ['content'],
};