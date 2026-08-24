export function createDashboardService({ logger }) {
  return {
    summary(traceId) {
      const data = {
        serverTime: new Date().toISOString(),
        status: 'ready',
        cards: [
          { id: 'architecture', labelKey: 'dashboard.cards.architecture', value: 'Vanilla ESM' },
          { id: 'runtime', labelKey: 'dashboard.cards.runtime', value: 'Hono + Web APIs' },
          { id: 'database', labelKey: 'dashboard.cards.database', value: 'Adapter based' },
        ],
      };
      logger.info('dashboard summary loaded', { traceId });
      return data;
    },
  };
}
