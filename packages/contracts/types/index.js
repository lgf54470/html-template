/**
 * packages/contracts/types —— 跨层共享的 JSDoc @typedef 契约。
 *
 * 本文件只包含类型注释（零运行时开销），供编辑器与阅读者使用。
 * 由于项目不做 TypeScript 转译，这里用 JSDoc 表达接口形状，
 * 与 ARCHITECTURE.md 中的契约示例保持一致。
 */

/**
 * @typedef {object} DbAdapter
 * 统一数据库适配器接口（ARCHITECTURE.md § 6.3）。
 * @property {(sql: string, params: unknown[]) => Promise<object[]>} query
 * @property {(sql: string, params: unknown[]) => Promise<{ changes: number; lastInsertId?: number }>} run
 * @property {(fn: (tx: DbAdapter) => Promise<unknown>) => Promise<unknown>} transaction
 */

/**
 * @typedef {object} ApiOk
 * @property {true} ok
 * @property {unknown} data
 */

/**
 * @typedef {object} ApiErrorBody
 * @property {false} ok
 * @property {{ code: string; message: string; traceId: string }} error
 */

/**
 * @typedef {ApiOk | ApiErrorBody} ApiResponse
 */

/**
 * @typedef {object} ModuleChildConfig
 * 子模块（子菜单）配置。
 * @property {string} id
 * @property {string} path
 * @property {string} labelKey
 * @property {boolean} [default]
 */

/**
 * @typedef {object} ModuleConfig
 * 前端模块契约（ARCHITECTURE.md § 5.2）。
 * @property {string} id
 * @property {number} order
 * @property {string} icon
 * @property {string} labelKey
 * @property {string[]} permissions
 * @property {ModuleChildConfig[]} children
 * @property {() => Promise<{ mount: Function; unmount: Function }>} mount
 */

/**
 * @typedef {object} Session
 * 会话令牌载荷（服务端签名，不可篡改）。
 * @property {string} sid
 * @property {string} dur
 * @property {number} exp
 */

/**
 * @typedef {object} SessionRecord
 * 前端本地保存的会话记录。
 * @property {string} token
 * @property {number} expiresAt
 * @property {string} duration
 */

/**
 * @typedef {object} TraceLog
 * 日志调用参数（除消息外的附加字段）。
 * @property {string} [traceId]
 * @property {string} [noteId]
 * @property {string} [conversationId]
 * @property {string} [attempt]
 * @property {number} [port]
 */

export {};
