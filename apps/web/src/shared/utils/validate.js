/**
 * shared/utils/validate —— 表单校验纯函数。
 */

export function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function minLength(value, n) {
  return typeof value === 'string' && value.length >= n;
}

export function maxLength(value, n) {
  return typeof value === 'string' && value.length <= n;
}

/** 校验器组合：返回错误消息数组。 */
export function validate(rules, value) {
  const errors = [];
  for (const rule of rules) {
    const msg = rule(value);
    if (msg) errors.push(msg);
  }
  return errors;
}
