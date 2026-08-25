/**
 * notes 模块 service —— 业务逻辑（不直接碰 db）。
 *
 * 事务策略（ARCHITECTURE.md § 6.3 跨平台说明）：
 * 写路径（创建/更新笔记 + 标签关联）整体放进 transaction，
 * 本地 SQLite 为真实事务；D1/Turso 为单批原子提交。
 * 事务内不做读操作（远程适配器限制，见 db adapter 类注释）。
 */

import { AppError } from '../../core/http/errors.js';

function validateTitle(title) {
  if (typeof title !== 'string' || title.trim().length === 0 || title.trim().length > 200) {
    throw new AppError('VALIDATION_ERROR', { status: 400, details: { title: 'required, max 200 chars' } });
  }
}

function validateContent(content) {
  if (typeof content !== 'string' || content.length > 100_000) {
    throw new AppError('VALIDATION_ERROR', { status: 400, details: { content: 'must be a string, max 100000 chars' } });
  }
}

function toNoteDto(row, tags = []) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    tags: tags.map((t) => ({ id: t.id, name: t.name, createdAt: Number(t.created_at) })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createNotesService({ repository, logger }) {
  /** 校验 tagIds 并返回其中真实存在的标签。 */
  async function resolveTagIds(tagIds) {
    const ids = Array.isArray(tagIds) ? [...new Set(tagIds.filter((x) => typeof x === 'string'))] : [];
    if (ids.length === 0) return [];
    const existing = await repository.getTagsByIds(ids);
    const existingSet = new Set(existing.map((t) => t.id));
    return ids.filter((id) => existingSet.has(id));
  }

  return {
    /** 创建笔记（含标签关联，事务）。 */
    async createNote({ title, content = '', tagIds: tagIdsArg = [] }, { traceId } = {}) {
      validateTitle(title);
      validateContent(content);
      const trimmedTitle = title.trim();
      const now = Date.now();
      const id = crypto.randomUUID();
      const tagIds = await resolveTagIds(tagIdsArg);
      await repository.transaction(async (tx) => {
        await tx.createNote({ id, title: trimmedTitle, content, createdAt: now, updatedAt: now });
        if (tagIds.length > 0) await tx.linkTags(id, tagIds);
      });
      const tags = tagIds.length > 0 ? await repository.getTagsByIds(tagIds) : [];
      logger.info('note created', { noteId: id, tagCount: tags.length, traceId });
      return toNoteDto({ id, title: trimmedTitle, content, created_at: now, updated_at: now }, tags);
    },

    /**
     * 游标分页列表。返回 { items, nextCursor }。
     * cursor 为路由层解码后的 [createdAt, id] 数组或 null。
     */
    async listNotes({ cursor = null, limit = 20, tagId = null } = {}) {
      const rows = await repository.listNotes({ cursor, limit, tagId });
      const hasMore = rows.length > limit;
      const page = hasMore ? rows.slice(0, limit) : rows;
      const tagMap = await repository.getTagsByNoteIds(page.map((r) => r.id));
      const items = page.map((r) => toNoteDto(r, tagMap.get(r.id) ?? []));
      const last = page[page.length - 1];
      const nextCursor = hasMore && last ? [last.created_at, last.id] : null;
      return { items, nextCursor };
    },

    /** 单条笔记（含标签）；不存在抛 404。 */
    async getNote(id) {
      const row = await repository.getNote(id);
      if (!row) throw new AppError('NOTES_NOT_FOUND', { status: 404 });
      const tagMap = await repository.getTagsByNoteIds([id]);
      return toNoteDto(row, tagMap.get(id) ?? []);
    },

    /** 更新笔记（标题/内容/标签，事务）。 */
    async updateNote(id, { title, content, tagIds: tagIdsArg }, { traceId } = {}) {
      const row = await repository.getNote(id);
      if (!row) throw new AppError('NOTES_NOT_FOUND', { status: 404 });
      validateTitle(title);
      validateContent(content ?? row.content);
      const tagIds = await resolveTagIds(tagIdsArg ?? []);
      await repository.transaction(async (tx) => {
        await tx.updateNote(id, { title, content, updatedAt: Date.now() });
        await tx.unlinkAllTags(id);
        if (tagIds.length > 0) await tx.linkTags(id, tagIds);
      });
      logger.info('note updated', { noteId: id, tagCount: tagIds.length, traceId });
      return this.getNote(id);
    },

    /** 删除笔记；不存在抛 404。 */
    async deleteNote(id, { traceId } = {}) {
      const row = await repository.getNote(id);
      if (!row) throw new AppError('NOTES_NOT_FOUND', { status: 404 });
      await repository.deleteNote(id);
      logger.info('note deleted', { noteId: id, traceId });
      return { id };
    },

    // ---------- 标签 ----------

    async listTags({ cursor = null, limit = 50 } = {}) {
      const rows = await repository.listTags({ cursor, limit });
      const hasMore = rows.length > limit;
      const items = (hasMore ? rows.slice(0, limit) : rows).map((r) => ({
        id: r.id,
        name: r.name,
        noteCount: r.note_count,
        createdAt: r.created_at,
      }));
      const last = rows[hasMore ? limit - 1 : rows.length - 1];
      const nextCursor = hasMore && last ? [last.created_at, last.id] : null;
      return { items, nextCursor };
    },

    async createTag({ name }, { traceId } = {}) {
      if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 50) {
        throw new AppError('VALIDATION_ERROR', { status: 400, details: { name: 'required, max 50 chars' } });
      }
      const trimmed = name.trim();
      const dup = await repository.getTagByName(trimmed);
      if (dup) throw new AppError('NOTES_TAG_DUPLICATE', { status: 409 });
      const id = crypto.randomUUID();
      await repository.createTag({ id, name: trimmed, createdAt: Date.now() });
      logger.info('tag created', { tagId: id, traceId });
      return { id, name: trimmed, createdAt: Date.now() };
    },

    async updateTag(id, { name }, { traceId } = {}) {
      if (typeof name !== 'string' || name.trim().length === 0 || name.trim().length > 50) {
        throw new AppError('VALIDATION_ERROR', { status: 400, details: { name: 'required, max 50 chars' } });
      }
      const row = await repository.getTag(id);
      if (!row) throw new AppError('NOTES_TAG_NOT_FOUND', { status: 404 });
      const trimmed = name.trim();
      const dup = await repository.getTagByName(trimmed);
      if (dup && dup.id !== id) throw new AppError('NOTES_TAG_DUPLICATE', { status: 409 });
      await repository.updateTag(id, { name: trimmed });
      logger.info('tag updated', { tagId: id, traceId });
      return { id, name: trimmed };
    },

    async deleteTag(id, { traceId } = {}) {
      const row = await repository.getTag(id);
      if (!row) throw new AppError('NOTES_TAG_NOT_FOUND', { status: 404 });
      await repository.deleteTag(id);
      logger.info('tag deleted', { tagId: id, traceId });
      return { id };
    },

    // ---------- 统计（public-api 用） ----------

    async getStats(limit = 5) {
      const [totalNotes, totalTags, recentNotes] = await Promise.all([
        repository.countNotes(),
        repository.countTags(),
        repository.recentNotes(limit),
      ]);
      return { totalNotes, totalTags, recentNotes };
    },
  };
}
