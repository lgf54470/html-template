# Bug 记录：对话框 cloneNode 导致确认按钮失效

- 日期：2026-08-25
- 现象：E2E 中点击"删除笔记"后确认对话框出现，但点"删除"按钮无任何反应，
  服务端收不到 `DELETE /api/notes/:id` 请求；`confirmDialog.show()` 的 Promise 永不 resolve。
- 定位过程：
  1. 先怀疑按钮选择器：用 CDP 逐条打印 `.fb-confirm__actions` 的按钮文本，
     确认 取消/删除 都在；
  2. 再怀疑事件未绑定：直接 evaluate 检查点击后对话框是否被移除（`finish` 会
     `dialog.remove()`）——点击后对话框仍在，说明 onClick 根本没执行；
  3. 读 `dialog.js` 源码：渲染面板时对外部挂载的子节点做 `cloneNode(true)`，
     而 **cloneNode 不复制事件监听器**——按钮是克隆体，onClick 全部丢失。
- 根因：`FbDialog.render()` 用 `[...this.childNodes].map(n => n.cloneNode(true))`
  把内容克隆进面板，克隆节点不带监听器。
- 修复：
  - `dialog.js`：改为**移动**（`appendChild`）而非克隆，保留真实节点与监听器；
  - 顺带修复同一处的两个连带问题：
    - `connectedCallback` 里 `root.appendChild(this)` 造成无限递归
      （重挂载再次触发 connectedCallback）——用 `parentElement !== root` 守卫；
    - `confirm-dialog.js` 的 description 在渲染后才插入，存在时机竞争——
      改为随 `content` 参数在渲染前就位。
- 预防：
  - 任何"渲染时搬运子节点"的逻辑，禁止 cloneNode（除非确定内容无监听器）；
  - 组件层改动跑 `just test-e2e`（对话框交互被 E2E 覆盖）。
