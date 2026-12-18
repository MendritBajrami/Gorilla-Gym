import { createNeonAuth } from "@neon/auth/next/server";

let cached: ReturnType<typeof createNeonAuth> | null = null;

function getConfig() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !cookieSecret) return null;
  return { baseUrl, cookieSecret };
}

export function isAuthConfigured() {
  return Boolean(getConfig());
}

export function getAuth() {
  if (cached) return cached;
  const config = getConfig();
  if (!config) {
    throw new Error("NEON_AUTH_BASE_URL and NEON_AUTH_COOKIE_SECRET must be configured.");
  }
  cached = createNeonAuth({ baseUrl: config.baseUrl, cookies: { secret: config.cookieSecret } });
  return cached;
}
