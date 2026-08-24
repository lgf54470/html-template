export function createChatService({ logger }) {
  return {
    status(traceId) {
      const data = { enabled: false, conversations: [], message: 'Chat provider is not configured' };
      logger.info('chat status loaded', { traceId });
      return data;
    },
  };
}
