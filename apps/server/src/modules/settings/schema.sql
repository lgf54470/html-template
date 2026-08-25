-- settings 模块表结构（全局配置 KV 表，ARCHITECTURE.md § 6.3 命名规范）
-- 本表由 settings 模块独占读写；其他模块需要配置数据时经 settings/public-api.js。
CREATE TABLE IF NOT EXISTS app_settings (
  key          TEXT PRIMARY KEY,
  value        TEXT NOT NULL,
  is_encrypted INTEGER NOT NULL DEFAULT 0,
  updated_at   INTEGER NOT NULL
);
