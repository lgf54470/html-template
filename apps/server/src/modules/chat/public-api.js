/**
 * chat 模块 public-api —— 受控对外窗口（唯一被允许被其他模块 import 的文件）。
 *
 * 为什么存在（ADR-0008）：dashboard 需要对话模块统计数字用于聚合展示，
 * 与 notes/public-api.js 同一策略：后端聚合，前端只 fetch 自己模块的接口。
 *
 * 契约：
 * - getStats(limit?: number): Promise<{
 *     totalConversations: number; totalMessages: number;
 *     recentMessages: Array<{ id: string; conversationId: string; role: string; content: string; created_at: number }>
 *   }>
 */

export function createChatPublicApi({ service }) {
  return {
    getStats: (limit) => service.getStats(limit),
  };
}
