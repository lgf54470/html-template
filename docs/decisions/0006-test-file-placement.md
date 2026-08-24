# ADR-0006: 测试文件集中存放 (tests/) 而非与源码同目录

**日期**：2025-08-25
**状态**：已采纳

## 背景

ARCHITECTURE.md §7 规定测试文件应与源码同目录同名（`notes.service.js` ↔ `notes.service.test.js`），以便"改代码时顺手看到同级测试"。但当前实现采用集中式目录结构：

```
apps/server/tests/unit/*.test.js
apps/server/tests/integration/*.test.js
apps/web/tests/unit/*.test.js
```

## 决策

**采用集中式 tests/ 目录**，理由：

1. **当前团队规模小，模块少**（5 个模块），集中存放方便运行 `node --test apps/*/tests/**` 一键全量。共置在 10+ 个模块下反而会分散。
2. **测试文件不应被 `check-module-boundaries.mjs` 扫描导入**（测试文件 import 所有模块是合法的，但若放在 modules/ 下会触发误报）。
3. **部分平台（Cloudflare Workers）仅部署 `apps/server/src/`**，分开存放避免测试代码被打包进生产。

## 后果

- 正面：测试可集中管理、一键运行、不干扰模块边界检查、不进入生产部署。
- 负面：偏离 ARCHITECTURE.md §7 的共置原则。本文档为该偏差提供正式记录，若未来模块数 > 20 时重新评估是否拆分。

## 相关

- 合规审计报告 2025-08-25 P3-19