/**
 * settings 模块 routes —— 仅参数校验 + 调用 service，不写 SQL、不碰加密工具。
 *
 * 路由顺序注意：/public 必须在 /:key 之前注册。
 * 网关密码修改已移除（密码哈希仅来自环境变量 AUTH_PASSWORD_HASH，不入库）。
 */

import { Hono } from 'hono';
import { ok } from '../../core/http/response.js';
import { AppError, validationError } from '../../core/http/errors.js';
import { readBody } from '../../core/http/validate.js';

export function createSettingsRoutes({ service, logger }) {
  const app = new Hono();

  // 公开：登录页/首屏语言与主题校准（无需鉴权，白名单见 app.js）
  app.get('/public', async (c) => {
    return ok(c, await service.getPublicSettings());
  });

  // 全部设置
  app.get('/', async (c) => {
    return ok(c, await service.getAllSettings());
  });

  // 单个设置
  app.get('/:key', async (c) => {
    const key = c.req.param('key');
    const value = await service.getSetting(key);
    if (value === null) throw new AppError('SETTINGS_NOT_FOUND', { status: 404 });
    return ok(c, { key, value });
  });

  // 写入设置（写穿透）
  app.put('/:key', async (c) => {
    const traceId = c.get('traceId');
    const key = c.req.param('key');
    const body = await readBody(c);
    if (!('value' in body)) throw validationError({ value: 'missing' });
    const result = await service.setSetting(key, body.value);
    logger.info('setting updated via api', { key, traceId });
    return ok(c, result);
  });

  return app;
}