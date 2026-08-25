/**
 * core/event-bus —— 命名空间化事件总线（ARCHITECTURE.md § 5.2 通信通道之一）。
 *
 * 事件名约定：`<domain>:<action>`，如 notes:created、auth:session-expired。
 * 发布者/订阅者互不知道对方存在，模块间不产生 import 耦合。
 */

export function createEventBus({ onError } = {}) {
  const map = new Map();
  const reportError = onError ?? ((err) => {
    // 默认：异步重抛，让错误可见且不中断当前调用栈（避免影响同批订阅者）
    setTimeout(() => {
      throw err;
    }, 0);
  });

  return {
    /** 订阅事件，返回取消订阅函数。 */
    on(event, fn) {
      if (!map.has(event)) map.set(event, new Set());
      map.get(event).add(fn);
      return () => this.off(event, fn);
    },

    off(event, fn) {
      map.get(event)?.delete(fn);
    },

    /** 同步广播（订阅者异常不影响其他订阅者）。 */
    emit(event, payload) {
      const set = map.get(event);
      if (!set) return;
      for (const fn of [...set]) {
        try {
          fn(payload);
        } catch (err) {
          // 不让某个订阅者的异常中断广播；交给 onError 上报（默认异步重抛）
          reportError(err);
        }
      }
    },

    /** 一次性订阅。 */
    once(event, fn) {
      const off = this.on(event, (payload) => {
        off();
        fn(payload);
      });
    },
  };
}
