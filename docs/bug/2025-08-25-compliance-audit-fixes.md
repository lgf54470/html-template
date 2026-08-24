# Bug: 浏览器空白页 — CSS 文件被作为 ES module import

**日期**：2025-08-25
**排查耗时**：~15 分钟
**严重程度**：阻断（页面完全白屏）

## 现象
`just dev` 启动后打开 `http://localhost:5174`，浏览器控制台无报错，页面完全空白，无任何渲染内容。

## 定位过程
1. 检查 `main.js`：发现有 `import './shared/styles/tokens.css'` 等 3 条 CSS 导入。
2. 浏览器不支持 `import` CSS 文件（MIME type `text/css` 被视为非法 JS 模块），整个模块图静默失败。
3. `dev-web.mjs` dev server 返回 200 OK 但浏览器拒绝执行，且多数浏览器不报错到控制台。

## 根因
浏览器 ES module 系统无法 `import` CSS 文件。`main.js` 顶部的三条 CSS import 导致整个模块依赖图谱加载中断。

## 修复
1. `main.js`：删除 3 条 CSS import。
2. `index.html`：改为 `<link rel="stylesheet">` 加载。
3. `dev-web.mjs`：修正 MIME type 检查 + SPA 回退。

## 预防
- 所有 CSS 一律通过 `<link>` 或 `CSSStyleSheet` API 注入，严禁 `import '*.css'`。
- 考虑在 `check-module-boundaries.mjs` 中增加对 CSS 文件 import 的静态检测。

---

# Bug: 登录按钮点击无响应

**日期**：2025-08-25
**排查耗时**：~20 分钟
**严重程度**：阻断（用户无法登录）

## 现象
登录页面渲染正常，输入密码后点击"登录"按钮没有任何反应，控制台无错误。

## 定位过程
1. 检查 `<ui-button>` 的 `_handleClick` 方法：存在但从未被连接到内部 `<button>` 的 click 事件。
2. Web Component 的 CustomEvent(`ui:action`) 事件链有竞态——`connectedCallback` → `render()` 清除 `innerHTML` 重置了 DOM。
3. API 请求到 `fetch('/api/auth/login')` 命中 port 5174（静态服务器）而非 port 3199（后端）。

## 根因
三层问题叠加：
- `<ui-button>` 的 `addEventListener('click')` 缺失——点击事件未绑定
- `window.__API_BASE__` 未设置——API 调用了静态文件服务器而非后端
- Web Component `connectedCallback` → `render()` 时序问题

## 修复
- `button.js`: 内部 `<button>` 添加 `addEventListener('click', this.#handleClick.bind(this))`。
- `index.html`: 设置 `window.__API_BASE__ = 'http://localhost:3199/api'`。
- `login-view.js`: 完全重写为纯 HTML（`<input>`, `<button>`），不用 `<ui-button>`/`<ui-input>`，消除 Web Component 事件竞态。

## 预防
- 纯 UI 组件（Button, Input）应优先用 `_handleClick` 在 `connectedCallback` 末尾显式绑定，不依赖 CustomEvent。
- 业务逻辑视图（如 login view）应直接使用原生 HTML 元素，只对可复用交互模式使用自定义元素。

---

# Bug: Private method '#handleSubmit' is not writable

**日期**：2025-08-25
**排查耗时**：~5 分钟
**严重程度**：阻断（登录页面崩溃）

## 现象
浏览器报 `TypeError: Private method '#handleSubmit' is not writable`，登录页面无法创建。

## 根因
`login-view.js` 构造函数中 `this.#handleSubmit = this.#handleSubmit.bind(this)` —— 私有方法是只读的，不能重新赋值。

## 修复
将 `async #handleSubmit(password, duration) { }` 改为 `#handleSubmit = async (password, duration) => { }`（私有字段 + 箭头函数自动绑定 this）。

## 预防
- 私有方法用于绑定：用箭头函数字段而非方法声明。
- 可写性检查纳入 code review checklist。

---

# Bug: 服务端拒绝所有密码 — AUTH_PASSWORD_HASH 占位符

**日期**：2025-08-25
**排查耗时**：~25 分钟
**严重程度**：阻断（登录永远失败）

## 现象
输入 admin123 → 401 AUTH_INVALID_PASSWORD。多次测试各种密码均失败。

## 定位过程
1. 检查 `.env` 文件中 `AUTH_PASSWORD_HASH=pbkdf2$sha256$600000$<salt-base64>$<hash-base64>` —— 这是模板占位符！
2. `<salt-base64>` 不是合法 base64 → `atob()` 抛异常 → `verifyPassword` 静默返回 false。
3. `auth/service.js` 中检测"hash 未设置"的条件是 `!process.env.AUTH_PASSWORD_HASH`（truthy 检查），但占位符字符串是 truthy 的，所以 dev 模式兜底逻辑从未触发。

## 根因
`.env.example` 的占位符 hash 被复制到了 `.env`，由于是 truthy 值，dev 模式"接受任意密码"逻辑被跳过。

## 修复
- `auth/service.js`: 增加占位符检测（含 `<salt-base64>` 或等于默认值 → 降级 dev 模式），`verifyPassword` 异常兜底。
- `.env`: 清除占位符，`AUTH_PASSWORD_HASH` 留空启 dev 模式。
- `.env.example`: 注释掉 hash，引导用户用 `just auth-set-password`。

## 预防
- CI 中增加 smoke test：验证 dev 模式下 `/api/auth/login` 返回 200。
- 在 `check-module-boundaries.mjs` 中增加对 `.env` 文件占位符的检测。