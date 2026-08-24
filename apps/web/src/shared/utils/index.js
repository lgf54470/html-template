/**
 * Shared utility functions — pure functions used across modules.
 */

/**
 * Escape HTML to prevent XSS when using innerHTML.
 */
export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Render safe HTML (escaped).
 */
export function renderSafeHTML(html) {
  return String(html).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

/**
 * Debounce a function.
 */
export function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Format a date using Intl.
 */
export function formatDate(date, locale = 'zh-CN', opts = {}) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', ...opts }).format(new Date(date));
}

/**
 * Format relative time.
 */
export function formatRelativeTime(date, locale = 'zh-CN') {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const diff = new Date(date) - Date.now();
  const seconds = Math.round(diff / 1000);
  const minutes = Math.round(seconds / 60);
  const hours = Math.round(minutes / 60);
  const days = Math.round(hours / 24);

  if (Math.abs(days) >= 1) return rtf.format(days, 'day');
  if (Math.abs(hours) >= 1) return rtf.format(hours, 'hour');
  if (Math.abs(minutes) >= 1) return rtf.format(minutes, 'minute');
  return rtf.format(seconds, 'second');
}

/**
 * Generate a simple unique ID.
 */
export function uid() {
  return crypto.randomUUID();
}