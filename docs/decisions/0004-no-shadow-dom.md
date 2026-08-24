# ADR-0004：共享组件不使用 Shadow DOM

- 状态：已接受
- 日期：2026-08-24

## 背景

组件需要自然继承全局 design tokens、工具类和主题状态，且模板不使用打包器来重复注入样式表。

## 决策

共享组件使用 `BaseComponent`/DOM 工厂和 `data-component` 约定隔离样式，不创建 Shadow Root。

## 后果

样式隔离强度略低于 Shadow DOM，但 CSS 变量、主题和有限工具类可以直接复用，运行时和维护成本更低。
