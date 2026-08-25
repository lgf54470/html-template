# ADR-0004：组件不用 Shadow DOM

- 状态：已接受（2026-08-25）
- 相关代码：`apps/web/src/core/component/index.js`、`apps/web/src/shared/components/`

## 背景

模板的组件体系基于 Custom Elements。Shadow DOM 能隔离样式，但带来：
表单控件穿透（`:host` 内 `<input>` 需要 `delegatesFocus`/form 关联处理）、
外部样式无法定制、调试困难，且与"组件样式统一走 design token"的目标重叠。

## 决策

组件渲染进**轻量 DOM**（light DOM）：

- 根节点自动带 `data-component="<name>"` 属性；
- 样式隔离靠 CSS 前缀约定（`fb-` 标签名 + BEM 类名），统一 token 变量；
- 自定义元素统一 `fb-` 前缀（`defineComponent` 自动补前缀）。

## 后果

- 样式可直接被外部覆盖、可用 `querySelector` 测试，调试与 E2E 都更简单；
- 代价是"类名撞车"风险——用前缀约定 + `just lint` 的样式字面量检查兜底。
