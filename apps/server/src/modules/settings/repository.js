/**
 * settings 模块 repository —— 唯一可访问 app_settings 表的文件。
 *
 * 加密约定（AGENTS.md § 8 / ARCHITECTURE.md § 6.3）：
 * 敏感 key（见 contracts ENCRYPTED_SETTING_KEYS）写入前统一调用 core/crypto.encryptField，
 * 读取后统一 decryptField；本模块之外禁止出现零散的加解密调用。
 */

import { encryptField, decryptField } from '../../core/crypto/index.js';

/**
 * @param {import('../../../../../packages/contracts/types/index.js').DbAdapter} db
 * @param {{ crypto?: { encryptField: Function; decryptField: Function } }} [opts]
 *   注入与 env 绑定的加解密工具（默认读 process.env）
 */
export function createSettingsRepository(db, { crypto } = {}) {
  const enc = crypto?.encryptField ?? encryptField;
  const dec = crypto?.decryptField ?? decryptField;

  return {
    /** 读取一行；不存在返回 null。 */
    async get(key) {
      const rows = await db.query('SELECT key, value, is_encrypted, updated_at FROM app_settings WHERE key = ?', [key]);
      return rows[0] ?? null;
    },

    /** 读取全部（按 key 排序）。 */
    async getAll() {
      return db.query('SELECT key, value, is_encrypted, updated_at FROM app_settings ORDER BY key');
    },

    /**
     * 写入（UPSERT）。isEncrypted 为 true 时加密存储。
     * @returns {Promise<{ key: string; isEncrypted: boolean; updatedAt: number }>}
     */
    async set(key, rawValue, { isEncrypted = false } = {}) {
      const stored = isEncrypted ? await enc(rawValue) : rawValue;
      const updatedAt = Date.now();
      await db.run(
        `INSERT INTO app_settings (key, value, is_encrypted, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, is_encrypted = excluded.is_encrypted, updated_at = excluded.updated_at`,
        [key, stored, isEncrypted ? 1 : 0, updatedAt],
      );
      return { key, isEncrypted, updatedAt };
    },

    /** 解密一行（is_encrypted 标记时）。失败抛错（由上层记录日志）。 */
    async reveal(row) {
      if (!row) return null;
      const value = row.is_encrypted ? await dec(row.value) : row.value;
      return { ...row, value };
    },
  };
}
