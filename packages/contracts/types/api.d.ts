/**
 * API contract types — JSDoc @typedef declarations for editor type hints.
 * No runtime code; purely for IDE support per ARCHITECTURE.md § 4.
 *
 * Usage: `/** @type {ApiResponse<Note>} * /` in any .js file.
 */

/**
 * Standard success response envelope.
 * @template T
 * @typedef {object} ApiResponse
 * @property {true} ok
 * @property {T} data
 */

/**
 * Standard error response envelope.
 * @typedef {object} ApiError
 * @property {false} ok
 * @property {{ code: string, message: string, traceId?: string }} error
 */

/**
 * @typedef {object} Note
 * @property {number} id
 * @property {string} title
 * @property {string} content
 * @property {number} created_at
 * @property {number} updated_at
 */

/**
 * @typedef {object} NoteListResult
 * @property {Note[]} items
 * @property {number|null} nextCursor
 */

/**
 * @typedef {object} ChatConversation
 * @property {number} id
 * @property {string} title
 * @property {string} model
 * @property {number} created_at
 * @property {number} updated_at
 */

/**
 * @typedef {object} ChatMessage
 * @property {number} id
 * @property {number} conversation_id
 * @property {'user'|'assistant'|'system'} role
 * @property {string} content
 * @property {number} created_at
 */

/**
 * @typedef {object} DashboardStats
 * @property {number} notes
 * @property {number} conversations
 */

/**
 * @typedef {object} AppSetting
 * @property {string} key
 * @property {string} value
 * @property {number} is_encrypted
 * @property {number} updated_at
 */

/**
 * @typedef {object} LoginRequest
 * @property {string} password
 * @property {string} duration
 */

/**
 * @typedef {object} LoginResponse
 * @property {string} token
 * @property {number} expiresAt
 */

/**
 * @typedef {'system'|'light'|'dark'} ThemePref
 * @typedef {'zh-CN'|'zh-TW'|'en'} Locale
 */