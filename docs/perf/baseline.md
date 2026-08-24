# 架构性能基线

当前构建不做 bundling 或 minify，`just build` 复制原生 ESM 到 `dist/`，因此模块懒加载边界与源码堆栈保持可见。

验证方式：

- 使用 `find dist/web/src -name '*.js' -print0 | xargs -0 wc -c` 统计首屏和模块资源。
- 使用迁移中的 `idx_notes_data_created_at_id` 支撑 notes 的 keyset 查询。
- 进程内 TTL 缓存默认 60 秒，仅用于读多写少的配置数据。

超过 ARCHITECTURE.md § 9 预算的功能必须在本目录追加实测数据和权衡说明。
