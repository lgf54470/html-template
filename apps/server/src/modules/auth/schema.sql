-- Auth module: No dedicated table — uses app_settings for password hash.
-- The login rate-limit counters are process-in-memory only.

-- app_settings keys used by auth module:
--   settings:auth:password-hash  -> AUTH_PASSWORD_HASH (PBKDF2 hash)
--   settings:auth:rate-limit     -> Rate limit config (JSON)