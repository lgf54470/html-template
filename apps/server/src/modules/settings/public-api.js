/**
 * settings 模块 public-api —— 受控对外窗口（供 app.js 组合根装配鉴权依赖）。
 *
 * 契约：
 * - getSetting(key: string): Promise<unknown>         读取单个设置值（解密后）
 * - getPublicSettings(): Promise<{ locale, theme }>   公开设置（登录页/首屏）
 * - setSetting(key: string, value: unknown)           写入（敏感 key 自动加密，写穿透）
 */

export function createSettingsPublicApi({ service }) {
  return {
    getSetting: (key) => service.getSetting(key),
    getPublicSettings: () => service.getPublicSettings(),
    setSetting: (key, value) => service.setSetting(key, value),
  };
}
