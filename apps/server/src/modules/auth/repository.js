export function createAuthRepository() {
  return {
    readSecrets(env) {
      return { passwordHash: env.AUTH_PASSWORD_HASH, tokenSecret: env.AUTH_TOKEN_SECRET };
    },
  };
}
