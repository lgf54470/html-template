/**
 * shared/utils/format —— 纯函数格式化工具（可单测）。
 */

/** 截断字符串（按码点安全截断，避免截断代理对）。 */
export function truncate(str, max = 80, suffix = '…') {
  if (typeof str !== 'string') return '';
  const chars = [...str];
  if (chars.length <= max) return str;
  return chars.slice(0, max).join('') + suffix;
}

/** 字节数人类可读。 */
export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let value = bytes;
  let unit = units[0];
  for (let i = 1; i < units.length && value >= 1024; i += 1) {
    value /= 1024;
    unit = units[i];
  }
  return `${value === 0 || value >= 100 ? Math.round(value) : value.toFixed(1)} ${unit}`;
}

/** 取文本摘要（去空白，用于列表预览）。 */
export function excerpt(content, max = 120) {
  if (typeof content !== 'string') return '';
  return truncate(content.replace(/\s+/g, ' ').trim(), max);
}

/** 首字母大写。 */
export function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** 是否合法 UUID。 */
export function isUuid(value) {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
