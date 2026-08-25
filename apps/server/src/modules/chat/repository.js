/**
 * chat 模块 repository —— 唯一可调用 core/adapters/db 的文件。
 */

const CONV_COLUMNS = 'id, title, created_at, updated_at';
const MSG_COLUMNS = 'id, conversation_id, role, content, created_at';

export function createChatRepository(db) {
  /**
   * 事务：把事务适配器（tx）包装成同接口 repository 传给回调（详见 notes/repository.js）。
   * @template T
   * @param {(tx: ReturnType<typeof createChatRepository>) => Promise<T>} fn
   */
  function transaction(fn) {
    return db.transaction((txDb) => fn(createChatRepository(txDb)));
  }

  return {
    transaction,

    /** 会话列表（含消息数、最后一条消息预览），按最近活跃排序。 */
    async listConversations() {
      const rows = await db.query(
        `SELECT c.id, c.title, c.created_at, c.updated_at,
                (SELECT COUNT(*) FROM chat_messages m WHERE m.conversation_id = c.id) AS message_count,
                (SELECT m2.content FROM chat_messages m2 WHERE m2.conversation_id = c.id
                 ORDER BY m2.created_at DESC, m2.id DESC LIMIT 1) AS last_message,
                (SELECT m3.role FROM chat_messages m3 WHERE m3.conversation_id = c.id
                 ORDER BY m3.created_at DESC, m3.id DESC LIMIT 1) AS last_role
         FROM chat_conversations c
         ORDER BY c.updated_at DESC, c.id DESC`,
      );
      return rows.map((r) => ({
        id: r.id,
        title: r.title,
        created_at: Number(r.created_at),
        updated_at: Number(r.updated_at),
        message_count: Number(r.message_count),
        last_message: r.last_message,
        last_role: r.last_role,
      }));
    },

    /** 单个会话；不存在返回 null。 */
    async getConversation(id) {
      const rows = await db.query('SELECT ' + CONV_COLUMNS + ' FROM chat_conversations WHERE id = ?', [id]);
      return rows[0] ?? null;
    },

    async createConversation({ id, title, createdAt, updatedAt }) {
      await db.run(
        'INSERT INTO chat_conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)',
        [id, title, createdAt, updatedAt],
      );
      return { id, title, created_at: createdAt, updated_at: updatedAt };
    },

    async touchConversation(id, updatedAt) {
      await db.run('UPDATE chat_conversations SET updated_at = ? WHERE id = ?', [updatedAt, id]);
    },

    async deleteConversation(id) {
      // 消息经 ON DELETE CASCADE 清除
      await db.run('DELETE FROM chat_conversations WHERE id = ?', [id]);
    },

    /** 某会话全部消息（时间升序）。 */
    async listMessages(conversationId) {
      const rows = await db.query(
        'SELECT ' + MSG_COLUMNS + ' FROM chat_messages WHERE conversation_id = ? ORDER BY created_at ASC, id ASC',
        [conversationId],
      );
      return rows.map((r) => ({
        id: r.id,
        conversationId: r.conversation_id,
        role: r.role,
        content: r.content,
        createdAt: Number(r.created_at),
      }));
    },

    async createMessage({ id, conversationId, role, content, createdAt }) {
      await db.run(
        'INSERT INTO chat_messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)',
        [id, conversationId, role, content, createdAt],
      );
      return { id, conversationId, role, content, createdAt };
    },

    // ---------- 统计（public-api 用） ----------

    async countConversations() {
      const rows = await db.query('SELECT COUNT(*) AS n FROM chat_conversations');
      return Number(rows[0]?.n ?? 0);
    },

    async countMessages() {
      const rows = await db.query('SELECT COUNT(*) AS n FROM chat_messages');
      return Number(rows[0]?.n ?? 0);
    },

    async recentMessages(limit) {
      const rows = await db.query(
        'SELECT ' + MSG_COLUMNS + ' FROM chat_messages ORDER BY created_at DESC, id DESC LIMIT ?',
        [limit],
      );
      return rows.map((r) => ({
        id: r.id,
        conversationId: r.conversation_id,
        role: r.role,
        content: r.content,
        createdAt: Number(r.created_at),
      }));
    },
  };
}
