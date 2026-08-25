/**
 * dashboard 模块 service —— 聚合展示数据（ARCHITECTURE.md § 5.2 受控例外）。
 *
 * 本模块没有自己的表：笔记/对话统计经由各自模块的 public-api.js 读取
 * （ADR-0007 / ADR-0008），而不是直接访问其他模块的表或内部文件。
 * 前端始终只 fetch /api/dashboard/*。
 */

export function createDashboardService({ notesPublicApi, chatPublicApi, logger }) {
  return {
    /** 总览：笔记统计 + 对话统计。 */
    async getOverview({ traceId } = {}) {
      const [notes, chat] = await Promise.all([
        notesPublicApi.getStats(5),
        chatPublicApi.getStats(5),
      ]);
      logger.info('dashboard overview generated', { traceId });
      return {
        notes: {
          totalNotes: notes.totalNotes,
          totalTags: notes.totalTags,
          // public-api 返回 snake_case 行，这里归一化为前端契约的 camelCase
          recentNotes: (notes.recentNotes ?? []).map((n) => ({
            id: n.id,
            title: n.title,
            createdAt: n.created_at ?? n.createdAt,
          })),
        },
        chat: {
          totalConversations: chat.totalConversations,
          totalMessages: chat.totalMessages,
          recentMessages: chat.recentMessages,
        },
        generatedAt: Date.now(),
      };
    },
  };
}
