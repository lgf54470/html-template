const MESSAGES = Object.freeze({
  'zh-CN': {
    AUTH_INVALID_CREDENTIALS: '密码不正确',
    AUTH_INVALID_DURATION: '会话时长无效',
    AUTH_SESSION_EXPIRED: '登录已过期',
    NOTES_NOT_FOUND: '笔记不存在',
    NOTES_INVALID_INPUT: '笔记内容无效',
    SETTINGS_INVALID: '显示设置无效',
    RATE_LIMITED: '尝试次数过多，请稍后再试',
  },
  'zh-TW': {
    AUTH_INVALID_CREDENTIALS: '密碼不正確',
    AUTH_INVALID_DURATION: '工作階段時長無效',
    AUTH_SESSION_EXPIRED: '登入已過期',
    NOTES_NOT_FOUND: '筆記不存在',
    NOTES_INVALID_INPUT: '筆記內容無效',
    SETTINGS_INVALID: '顯示設定無效',
    RATE_LIMITED: '嘗試次數過多，請稍後再試',
  },
  en: {
    AUTH_INVALID_CREDENTIALS: 'Invalid password',
    AUTH_INVALID_DURATION: 'Invalid session duration',
    AUTH_SESSION_EXPIRED: 'Session expired',
    NOTES_NOT_FOUND: 'Note not found',
    NOTES_INVALID_INPUT: 'Invalid note content',
    SETTINGS_INVALID: 'Invalid display settings',
    RATE_LIMITED: 'Too many attempts, try again later',
  },
});

export function errorMessage(code, locale = 'zh-CN', fallback = 'Request failed') {
  return MESSAGES[locale]?.[code] ?? MESSAGES['zh-CN'][code] ?? fallback;
}
