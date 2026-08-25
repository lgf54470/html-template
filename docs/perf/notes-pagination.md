# 性能：笔记游标分页

## 背景

`AGENTS.md § 8.7`：分页接口一律使用游标分页，不使用 `OFFSET`。
`notes_data` 可能随使用时间增长，`OFFSET` 在大偏移下需要扫描并丢弃前面的行。

## 实现

- 复合键游标 `(created_at DESC, id DESC)`，WHERE 条件：

  ```sql
  (n.created_at < ? OR (n.created_at = ? AND n.id < ?))
  ```

- 每次多取一条（`LIMIT ?+1`）判断是否有下一页；
- `db/migrations/0001_init.sql` 建立复合索引
  `idx_notes_data_created_at (created_at DESC, id DESC)` 支撑该查询。

## 指标

- `OFFSET 10000`：SQLite 需扫描并丢弃 10000 行，耗时随偏移线性增长；
- 游标分页：每次查询恒为索引范围扫描（约 20+1 行），与页数无关。

## 验证

- 集成测试 `apps/server/tests/integration/notes.test.js` 覆盖翻页与
  "非法 cursor 被忽略（回退第一页）"的行为；
- 需要时可用 `scripts/seed.mjs` 灌入批量数据做压测对比。
