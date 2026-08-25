/**
 * notes 模块 public-api —— 受控对外窗口（唯一被允许被其他模块 import 的文件）。
 *
 * 为什么存在（ADR-0007）：dashboard 需要笔记统计数字用于聚合展示。
 * 优先方案是后端聚合接口（避免前端跨模块 fetch），因此由 dashboard 模块
 * 经本文件读取统计，而不是让 dashboard 直接访问 notes 的表或内部文件。
 *
 * 契约：
 * - getStats(limit?: number): Promise<{
 *     totalNotes: number; totalTags: number;
 *     recentNotes: Array<{ id: string; title: string; created_at: number }>
 *   }>
 */

export function createNotesPublicApi({ service }) {
  return {
    getStats: (limit) => service.getStats(limit),
  };
}
