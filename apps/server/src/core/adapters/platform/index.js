/**
 * core/adapters/platform —— 平台差异封装（ARCHITECTURE.md § 8）。
 *
 * 唯一职责：判断当前运行平台、统一读取环境变量/绑定，并把环境注入到请求上下文。
 * 不写任何业务逻辑。
 */

/**
 * 判断当前平台。
 * @param {Record<string, unknown>} env app.fetch 注入的环境（含 __platform 标记或平台绑定）
 * @returns {'cloudflare'|'vercel'|'deno'|'node'|'unknown'}
 */
export function detectPlatform(env) {
  if (env?.__platform) return env.__platform;
  // 有 D1 binding 说明在 Cloudflare Workers 环境
  if (env?.DB) return 'cloudflare';
  return 'unknown';
}

/**
 * 读取 env 对象：兼容“普通对象”与“函数提供者”（Workers 场景 env 每请求不同）。
 * @param {Record<string, unknown>|(() => Record<string, unknown>)} env
 */
export function readEnv(env) {
  if (typeof env === 'function') return env();
  return env ?? {};
}

/**
 * 是否开发环境（NODE_ENV !== 'production'）。
 * @param {Record<string, unknown>} env
 */
export function isDevelopment(env) {
  const nodeEnv = readEnv(env).NODE_ENV;
  return nodeEnv !== 'production' && nodeEnv !== 'test';
}
